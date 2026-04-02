using OrderingSystemAPI.Models.DTOs;

namespace OrderingSystemAPI.Services.Interfaces
{
    public interface IOrderService
    {
        Task<(bool Success, OrderResponseDto? Data, string Message)> CheckoutAsync(int customerId);
        Task<List<OrderResponseDto>> GetAllOrdersAsync();
        Task<OrderResponseDto?> GetOrderByIdAsync(int id);
        Task<List<OrderResponseDto>> GetOrdersByCustomerIdAsync(int customerId);
        Task<(bool Success, string Message)> DeleteOrderAsync(int id);
    }
}
