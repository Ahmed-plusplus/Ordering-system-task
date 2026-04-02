using OrderingSystemAPI.Models.DTOs;

namespace OrderingSystemAPI.Services.Interfaces
{
    public interface IProductService
    {
        Task<List<ProductDto>> GetAllProductsAsync();
        Task<ProductDto?> GetProductByIdAsync(int id);
        Task<(bool Success, ProductDto? Data, string Message)> CreateProductAsync(CreateProductDto dto);
    }
}
