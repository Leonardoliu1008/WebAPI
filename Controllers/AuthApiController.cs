using EletroLnd.Api.Data;
using EletroLnd.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EletroLnd.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthApiController : ControllerBase
    {
        private readonly AppDbContext _context;
        public AuthApiController(AppDbContext context) => _context = context;

        [HttpPost("Register")]
        public async Task<IActionResult> Register([FromBody] Usuario user)
        {
            if (string.IsNullOrWhiteSpace(user.Email) || string.IsNullOrWhiteSpace(user.SenhaHash))
                return BadRequest(new { message = "Email e senha são obrigatórios." });

            if (await _context.Usuarios.AnyAsync(u => u.Email == user.Email))
                return BadRequest(new { message = "Email já cadastrado." });

            user.SenhaHash = BCrypt.Net.BCrypt.HashPassword(user.SenhaHash);
            _context.Usuarios.Add(user);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Usuário cadastrado com sucesso!" });
        }

        [HttpPost("Login")]
        public async Task<IActionResult> Login([FromBody] Usuario login)
        {
            if (string.IsNullOrWhiteSpace(login.Email) || string.IsNullOrWhiteSpace(login.SenhaHash))
                return BadRequest(new { message = "Email e senha são obrigatórios." });

            var user = await _context.Usuarios.FirstOrDefaultAsync(u => u.Email == login.Email);
            if (user == null) return Unauthorized(new { message = "Credenciais inválidas." });

            var ok = BCrypt.Net.BCrypt.Verify(login.SenhaHash, user.SenhaHash);
            if (!ok) return Unauthorized(new { message = "Credenciais inválidas." });

            return Ok(new { username = user.Nome, email = user.Email });
        }
    }
}
