using OrderingSystemAPI.Models;

namespace OrderingSystemAPI.Repositories.Interfaces
{
    public interface IOrderRepository
    {
        Task<Order?> GetByIdAsync(int id);
        Task<Order?> GetByIdWithItemsAsync(int id);
        Task<List<Order>> GetAllAsync();
        Task<List<Order>> GetAllWithItemsAsync();
        Task<List<Order>> GetByCustomerIdAsync(int customerId);
        Task<List<Order>> GetByCustomerIdWithItemsAsync(int customerId);
        Task AddAsync(Order order);
        Task UpdateAsync(Order order);
        Task<int> CountDeletedTodayByCustomerAsync(int customerId);
        Task SaveChangesAsync();
    }
}
