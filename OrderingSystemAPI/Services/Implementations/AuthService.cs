using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using OrderingSystemAPI.Models;
using OrderingSystemAPI.Models.DTOs;
using OrderingSystemAPI.Repositories.Interfaces;
using OrderingSystemAPI.Services.Interfaces;

namespace OrderingSystemAPI.Services.Implementations
{
    public class AuthService : IAuthService
    {
        private readonly ICustomerRepository _customerRepository;
        private readonly IConfiguration _configuration;

        public AuthService(ICustomerRepository customerRepository, IConfiguration configuration)
        {
            _customerRepository = customerRepository;
            _configuration = configuration;
        }

        public async Task<(bool Success, string Message)> RegisterAsync(RegisterDto dto)
        {
            if (await _customerRepository.EmailExistsAsync(dto.Email))
                return (false, "Email already exists.");

            var customer = new Customer
            {
                FullName = dto.FullName,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
            };

            await _customerRepository.AddAsync(customer);
            await _customerRepository.SaveChangesAsync();

            return (true, "Registration successful.");
        }

        public async Task<(bool Success, AuthResponseDto? Data, string Message)> LoginAsync(LoginDto dto)
        {
            var customer = await _customerRepository.GetByEmailAsync(dto.Email);

            if (customer == null || !BCrypt.Net.BCrypt.Verify(dto.Password, customer.PasswordHash))
                return (false, null, "Invalid email or password.");

            var token = GenerateJwtToken(customer);

            var response = new AuthResponseDto
            {
                Token = token,
                FullName = customer.FullName,
                Email = customer.Email,
                CustomerId = customer.Id
            };

            return (true, response, "Login successful.");
        }

        private string GenerateJwtToken(Customer customer)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim("CustomerId", customer.Id.ToString()),
                new Claim(ClaimTypes.Email, customer.Email),
                new Claim(ClaimTypes.Name, customer.FullName)
            };

            var expiryHours = int.Parse(_configuration["Jwt:ExpiryInHours"] ?? "24");

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(expiryHours),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
