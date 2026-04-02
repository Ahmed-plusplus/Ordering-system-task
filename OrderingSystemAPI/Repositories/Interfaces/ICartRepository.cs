using OrderingSystemAPI.Models;

namespace OrderingSystemAPI.Repositories.Interfaces
{
    public interface ICartRepository
    {
        Task<CartItem?> GetByIdAsync(int id);
        Task<CartItem?> GetByCustomerAndProductAsync(int customerId, int productId);
        Task<List<CartItem>> GetByCustomerIdAsync(int customerId);
        Task AddAsync(CartItem cartItem);
        Task UpdateAsync(CartItem cartItem);
        Task RemoveAsync(CartItem cartItem);
        Task ClearCustomerCartAsync(int customerId);
        Task SaveChangesAsync();
    }
}
