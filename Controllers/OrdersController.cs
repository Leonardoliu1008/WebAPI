using EletroLnd.Api.Data;
using EletroLnd.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EletroLnd.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;
        public OrdersController(AppDbContext context) => _context = context;

        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] Pedido pedido)
        {
            if (pedido == null) return BadRequest();
            _context.Pedidos.Add(pedido);
            await _context.SaveChangesAsync();
            return Ok(new { orderId = pedido.Id });
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Pedido>>> GetOrders()
        {
            return await _context.Pedidos.ToListAsync();
        }
    }
}
