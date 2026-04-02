using OrderingSystemAPI.Models;
using OrderingSystemAPI.Models.DTOs;
using OrderingSystemAPI.Repositories.Interfaces;
using OrderingSystemAPI.Services.Interfaces;

namespace OrderingSystemAPI.Services.Implementations
{
    public class CartService : ICartService
    {
        private readonly ICartRepository _cartRepository;
        private readonly IProductRepository _productRepository;

        public CartService(ICartRepository cartRepository, IProductRepository productRepository)
        {
            _cartRepository = cartRepository;
            _productRepository = productRepository;
        }

        public async Task<List<CartItemDto>> GetCartAsync(int customerId)
        {
            var items = await _cartRepository.GetByCustomerIdAsync(customerId);
            return items.Select(MapToDto).ToList();
        }

        public async Task<(bool Success, string Message)> AddToCartAsync(int customerId, AddToCartDto dto)
        {
            var product = await _productRepository.GetByIdAsync(dto.ProductId);
            if (product == null)
                return (false, "Product not found.");

            if (product.Stock < dto.Quantity)
                return (false, "Insufficient stock.");

            var existingItem = await _cartRepository.GetByCustomerAndProductAsync(customerId, dto.ProductId);
            if (existingItem != null)
            {
                existingItem.Quantity += dto.Quantity;
                if (existingItem.Quantity > product.Stock)
                    return (false, "Insufficient stock for the requested quantity.");

                await _cartRepository.UpdateAsync(existingItem);
            }
            else
            {
                var cartItem = new CartItem
                {
                    CustomerId = customerId,
                    ProductId = dto.ProductId,
                    Quantity = dto.Quantity
                };
                await _cartRepository.AddAsync(cartItem);
            }

            await _cartRepository.SaveChangesAsync();
            return (true, "Item added to cart.");
        }

        public async Task<(bool Success, string Message)> UpdateCartItemAsync(int customerId, int cartItemId, UpdateCartItemDto dto)
        {
            var cartItem = await _cartRepository.GetByIdAsync(cartItemId);
            if (cartItem == null)
                return (false, "Cart item not found.");

            if (cartItem.CustomerId != customerId)
                return (false, "Cart item does not belong to you.");

            if (dto.Quantity <= 0)
                return (false, "Quantity must be greater than zero.");

            var product = await _productRepository.GetByIdAsync(cartItem.ProductId);
            if (product != null && dto.Quantity > product.Stock)
                return (false, "Insufficient stock for the requested quantity.");

            cartItem.Quantity = dto.Quantity;
            await _cartRepository.UpdateAsync(cartItem);
            await _cartRepository.SaveChangesAsync();

            return (true, "Cart item updated.");
        }

        public async Task<(bool Success, string Message)> RemoveFromCartAsync(int customerId, int cartItemId)
        {
            var cartItem = await _cartRepository.GetByIdAsync(cartItemId);
            if (cartItem == null)
                return (false, "Cart item not found.");

            if (cartItem.CustomerId != customerId)
                return (false, "Cart item does not belong to you.");

            await _cartRepository.RemoveAsync(cartItem);
            await _cartRepository.SaveChangesAsync();

            return (true, "Item removed from cart.");
        }

        public async Task<(bool Success, string Message)> ClearCartAsync(int customerId)
        {
            await _cartRepository.ClearCustomerCartAsync(customerId);
            await _cartRepository.SaveChangesAsync();

            return (true, "Cart cleared.");
        }

        private static CartItemDto MapToDto(CartItem item)
        {
            return new CartItemDto
            {
                Id = item.Id,
                ProductId = item.ProductId,
                ProductName = item.Product.Name,
                UnitPrice = item.Product.Price,
                Quantity = item.Quantity,
                Subtotal = item.Product.Price * item.Quantity
            };
        }
    }
}
