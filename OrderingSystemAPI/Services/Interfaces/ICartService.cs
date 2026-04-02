using OrderingSystemAPI.Models.DTOs;

namespace OrderingSystemAPI.Services.Interfaces
{
    public interface ICartService
    {
        Task<List<CartItemDto>> GetCartAsync(int customerId);
        Task<(bool Success, string Message)> AddToCartAsync(int customerId, AddToCartDto dto);
        Task<(bool Success, string Message)> UpdateCartItemAsync(int customerId, int cartItemId, UpdateCartItemDto dto);
        Task<(bool Success, string Message)> RemoveFromCartAsync(int customerId, int cartItemId);
        Task<(bool Success, string Message)> ClearCartAsync(int customerId);
    }
}
