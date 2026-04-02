using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderingSystemAPI.Models.DTOs;
using OrderingSystemAPI.Services.Interfaces;

namespace OrderingSystemAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        private int GetCustomerId()
        {
            return int.Parse(User.FindFirst("CustomerId")!.Value);
        }

        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            var customerId = GetCustomerId();
            var items = await _cartService.GetCartAsync(customerId);
            return Ok(items);
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart(AddToCartDto dto)
        {
            var customerId = GetCustomerId();
            var result = await _cartService.AddToCartAsync(customerId, dto);

            if (!result.Success)
                return BadRequest(result.Message);

            return Ok(new { message = result.Message });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCartItem(int id, UpdateCartItemDto dto)
        {
            var customerId = GetCustomerId();
            var result = await _cartService.UpdateCartItemAsync(customerId, id, dto);

            if (!result.Success)
                return BadRequest(result.Message);

            return Ok(new { message = result.Message });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveFromCart(int id)
        {
            var customerId = GetCustomerId();
            var result = await _cartService.RemoveFromCartAsync(customerId, id);

            if (!result.Success)
                return BadRequest(result.Message);

            return Ok(new { message = result.Message });
        }

        [HttpDelete]
        public async Task<IActionResult> ClearCart()
        {
            var customerId = GetCustomerId();
            var result = await _cartService.ClearCartAsync(customerId);
            return Ok(new { message = result.Message });
        }
    }
}
