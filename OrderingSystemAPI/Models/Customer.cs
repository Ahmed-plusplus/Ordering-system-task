using System.ComponentModel.DataAnnotations;

namespace OrderingSystemAPI.Models
{
    public class Customer
    {
        public int Id { get; set; }

        [Required]
        public string FullName { get; set; } = string.Empty;

        [Required]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        public DateTime? BannedUntil { get; set; }

        public ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}
