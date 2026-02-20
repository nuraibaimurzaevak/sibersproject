using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Sibers.DataAccess.Repositories;
using Sibers.Domain.Entities;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace Sibers.WebAPI.Controllers
{
    /// <summary>
    /// Document upload and management controller
    /// </summary>
    [ApiController]
    [Route("api/projects/{projectId}/documents")]
    [Authorize]
    public class DocumentsController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly string _uploadPath;

        public DocumentsController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
            _uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "Uploads");
            
            if (!Directory.Exists(_uploadPath))
            {
                Directory.CreateDirectory(_uploadPath);
            }
        }

        /// <summary>
        /// Upload documents to project (HTML5 drag & drop)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> Upload(int projectId, [FromForm] IFormFileCollection files)
        {
            if (files == null || files.Count == 0)
            {
                return BadRequest(new { Message = "No files uploaded" });
            }

            // Verify project exists
            var project = await _unitOfWork.Projects.GetByIdAsync(projectId);
            if (project == null)
            {
                return NotFound(new { Message = "Project not found" });
            }

            var uploadedDocuments = new List<Document>();
            var maxFileSize = 10 * 1024 * 1024; // 10MB

            foreach (var file in files)
            {
                if (file.Length > maxFileSize)
                {
                    return BadRequest(new { Message = $"File {file.FileName} exceeds 10MB limit" });
                }

                var fileName = $"{Guid.NewGuid()}_{Path.GetFileName(file.FileName)}";
                var filePath = Path.Combine(_uploadPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                var document = new Document
                {
                    FileName = file.FileName,
                    FilePath = filePath,
                    ContentType = file.ContentType,
                    FileSize = file.Length,
                    ProjectId = projectId
                };

                await _unitOfWork.Documents.AddAsync(document);
                uploadedDocuments.Add(document);
            }

            await _unitOfWork.SaveChangesAsync();

            return Ok(new 
            { 
                Message = $"{uploadedDocuments.Count} files uploaded successfully",
                Documents = uploadedDocuments.Select(d => new 
                {
                    d.Id,
                    d.FileName,
                    d.FileSize,
                    d.UploadedAt
                })
            });
        }

        /// <summary>
        /// Get all documents for project
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetByProject(int projectId)
        {
            var documents = await _unitOfWork.Documents.GetAsync(d => d.ProjectId == projectId);
            return Ok(documents.Select(d => new 
            {
                d.Id,
                d.FileName,
                d.ContentType,
                d.FileSize,
                d.UploadedAt
            }));
        }

        /// <summary>
        /// Download document
        /// </summary>
        [HttpGet("{documentId}/download")]
        public async Task<IActionResult> Download(int projectId, int documentId)
        {
            var document = await _unitOfWork.Documents.GetByIdAsync(documentId);
            if (document == null || document.ProjectId != projectId)
            {
                return NotFound();
            }

            if (!System.IO.File.Exists(document.FilePath))
            {
                return NotFound(new { Message = "File not found on server" });
            }

            var memory = new MemoryStream();
            using (var stream = new FileStream(document.FilePath, FileMode.Open))
            {
                await stream.CopyToAsync(memory);
            }
            memory.Position = 0;

            return File(memory, document.ContentType ?? "application/octet-stream", document.FileName);
        }

        /// <summary>
        /// Delete document
        /// </summary>
        [HttpDelete("{documentId}")]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> Delete(int projectId, int documentId)
        {
            var document = await _unitOfWork.Documents.GetByIdAsync(documentId);
            if (document == null || document.ProjectId != projectId)
            {
                return NotFound();
            }

            // Delete physical file
            if (System.IO.File.Exists(document.FilePath))
            {
                System.IO.File.Delete(document.FilePath);
            }

            await _unitOfWork.Documents.DeleteAsync(documentId);
            await _unitOfWork.SaveChangesAsync();

            return NoContent();
        }
    }
}