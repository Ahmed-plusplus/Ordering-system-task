using OrderingSystemAPI.Models.DTOs;

namespace OrderingSystemAPI.Services.Interfaces
{
    public interface IAuthService
    {
        Task<(bool Success, string Message)> RegisterAsync(RegisterDto dto);
        Task<(bool Success, AuthResponseDto? Data, string Message)> LoginAsync(LoginDto dto);
    }
}
