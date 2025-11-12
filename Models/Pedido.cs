namespace EletroLnd.Api.Models
{
    public class Pedido
    {
        public int Id { get; set; }
        public string Usuario { get; set; } = string.Empty;
        public decimal Total { get; set; }
        public string ItensJson { get; set; } = string.Empty;
        public DateTime Data { get; set; } = DateTime.UtcNow;
    }
}
