namespace EletroLnd.Api.Models
{
    public class Order
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty; // usuário que fez o pedido
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public decimal Total { get; set; }
        public string ItemsJson { get; set; } = string.Empty; // JSON dos itens (simples)
    }
}
