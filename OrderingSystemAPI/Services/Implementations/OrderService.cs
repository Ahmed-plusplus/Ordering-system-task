using OrderingSystemAPI.Models;
using OrderingSystemAPI.Models.DTOs;
using OrderingSystemAPI.Repositories.Interfaces;
using OrderingSystemAPI.Services.Interfaces;

namespace OrderingSystemAPI.Services.Implementations
{
    public class OrderService : IOrderService
    {
        private readonly IOrderRepository _orderRepository;
        private readonly ICustomerRepository _customerRepository;
        private readonly ICartRepository _cartRepository;
        private readonly IProductRepository _productRepository;

        public OrderService(
            IOrderRepository orderRepository,
            ICustomerRepository customerRepository,
            ICartRepository cartRepository,
            IProductRepository productRepository)
        {
            _orderRepository = orderRepository;
            _customerRepository = customerRepository;
            _cartRepository = cartRepository;
            _productRepository = productRepository;
        }

        public async Task<(bool Success, OrderResponseDto? Data, string Message)> CheckoutAsync(int customerId)
        {
            var customer = await _customerRepository.GetByIdAsync(customerId);
            if (customer == null)
                return (false, null, "Customer not found.");

            if (customer.BannedUntil.HasValue && customer.BannedUntil > DateTime.UtcNow)
                return (false, null, "You are temporarily banned from creating orders.");

            var cartItems = await _cartRepository.GetByCustomerIdAsync(customerId);
            if (cartItems.Count == 0)
                return (false, null, "Your cart is empty.");

            foreach (var cartItem in cartItems)
            {
                var product = cartItem.Product;
                if (product.Stock < cartItem.Quantity)
                    return (false, null, $"Insufficient stock for '{product.Name}'. Available: {product.Stock}, Requested: {cartItem.Quantity}.");
            }

            decimal totalAmount = cartItems.Sum(ci => ci.Product.Price * ci.Quantity);

            var order = new Order
            {
                CustomerId = customerId,
                TotalAmount = totalAmount,
                CreatedAt = DateTime.UtcNow
            };

            foreach (var cartItem in cartItems)
            {
                var orderItem = new OrderItem
                {
                    ProductId = cartItem.ProductId,
                    ProductName = cartItem.Product.Name,
                    UnitPrice = cartItem.Product.Price,
                    Quantity = cartItem.Quantity
                };
                order.OrderItems.Add(orderItem);

                cartItem.Product.Stock -= cartItem.Quantity;
                await _productRepository.UpdateAsync(cartItem.Product);
            }

            await _orderRepository.AddAsync(order);

            await _cartRepository.ClearCustomerCartAsync(customerId);

            await _orderRepository.SaveChangesAsync();

            var response = MapToDto(order);
            return (true, response, "Order placed successfully.");
        }

        public async Task<List<OrderResponseDto>> GetAllOrdersAsync()
        {
            var orders = await _orderRepository.GetAllWithItemsAsync();
            return orders.Select(MapToDto).ToList();
        }

        public async Task<OrderResponseDto?> GetOrderByIdAsync(int id)
        {
            var order = await _orderRepository.GetByIdWithItemsAsync(id);
            return order == null ? null : MapToDto(order);
        }

        public async Task<List<OrderResponseDto>> GetOrdersByCustomerIdAsync(int customerId)
        {
            var orders = await _orderRepository.GetByCustomerIdWithItemsAsync(customerId);
            return orders.Select(MapToDto).ToList();
        }

        public async Task<(bool Success, string Message)> DeleteOrderAsync(int id)
        {
            var order = await _orderRepository.GetByIdAsync(id);
            if (order == null)
                return (false, "Order not found.");

            order.IsDeleted = true;
            order.DeletedAt = DateTime.UtcNow;
            await _orderRepository.UpdateAsync(order);
            await _orderRepository.SaveChangesAsync();

            var deletedTodayCount = await _orderRepository.CountDeletedTodayByCustomerAsync(order.CustomerId);
            if (deletedTodayCount >= 3)
            {
                var customer = await _customerRepository.GetByIdAsync(order.CustomerId);
                if (customer != null)
                {
                    customer.BannedUntil = DateTime.UtcNow.AddHours(6);
                    await _customerRepository.UpdateAsync(customer);
                    await _customerRepository.SaveChangesAsync();
                }
            }

            return (true, "Order deleted successfully.");
        }

        private static OrderResponseDto MapToDto(Order order)
        {
            return new OrderResponseDto
            {
                Id = order.Id,
                TotalAmount = order.TotalAmount,
                CreatedAt = order.CreatedAt,
                CustomerId = order.CustomerId,
                Items = order.OrderItems.Select(oi => new OrderItemDto
                {
                    Id = oi.Id,
                    ProductName = oi.ProductName,
                    UnitPrice = oi.UnitPrice,
                    Quantity = oi.Quantity,
                    Subtotal = oi.UnitPrice * oi.Quantity
                }).ToList()
            };
        }
    }
}
