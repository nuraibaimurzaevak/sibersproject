using System;
using System.ComponentModel.DataAnnotations;

namespace Sibers.Domain.Entities
{
    /// <summary>
    /// Document entity for project file attachments
    /// </summary>
    public class Document
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(255)]
        public string FileName { get; set; }

        [Required]
        [MaxLength(500)]
        public string FilePath { get; set; }

        [MaxLength(100)]
        public string ContentType { get; set; }

        public long FileSize { get; set; }

        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

        /// <summary>
        /// Foreign key to project
        /// </summary>
        public int ProjectId { get; set; }

        /// <summary>
        /// Navigation property to project
        /// </summary>
        public virtual Project Project { get; set; }
    }
}