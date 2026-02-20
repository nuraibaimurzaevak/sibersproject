using System.ComponentModel.DataAnnotations;

namespace Sibers.BusinessLogic.DTOs
{
    /// <summary>
    /// DTO for updating employee information
    /// </summary>
    public class UpdateEmployeeDto
    {
        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; }

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; }

        [MaxLength(100)]
        public string MiddleName { get; set; }

        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Required]
        public string Role { get; set; }

         /// <summary>
        /// Optional password - only updated if provided
        /// </summary>
        [MinLength(6)]
        public string Password { get; set; } 
    }
}