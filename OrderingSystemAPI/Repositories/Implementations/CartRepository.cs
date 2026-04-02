using Microsoft.EntityFrameworkCore;
using OrderingSystemAPI.Data;
using OrderingSystemAPI.Models;
using OrderingSystemAPI.Repositories.Interfaces;

namespace OrderingSystemAPI.Repositories.Implementations
{
    public class CartRepository : ICartRepository
    {
        private readonly AppDbContext _context;

        public CartRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<CartItem?> GetByIdAsync(int id)
        {
            return await _context.CartItems
                .Include(c => c.Product)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<CartItem?> GetByCustomerAndProductAsync(int customerId, int productId)
        {
            return await _context.CartItems
                .FirstOrDefaultAsync(c => c.CustomerId == customerId && c.ProductId == productId);
        }

        public async Task<List<CartItem>> GetByCustomerIdAsync(int customerId)
        {
            return await _context.CartItems
                .Include(c => c.Product)
                .Where(c => c.CustomerId == customerId)
                .ToListAsync();
        }

        public async Task AddAsync(CartItem cartItem)
        {
            _context.CartItems.Add(cartItem);
        }

        public async Task UpdateAsync(CartItem cartItem)
        {
            _context.CartItems.Update(cartItem);
        }

        public async Task RemoveAsync(CartItem cartItem)
        {
            _context.CartItems.Remove(cartItem);
        }

        public async Task ClearCustomerCartAsync(int customerId)
        {
            var items = await _context.CartItems
                .Where(c => c.CustomerId == customerId)
                .ToListAsync();

            _context.CartItems.RemoveRange(items);
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}
