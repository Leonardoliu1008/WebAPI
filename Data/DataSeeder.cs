using EletroLnd.Api.Models;

namespace EletroLnd.Api.Data
{
    public static class DataSeeder
    {
        public static void Seed(AppDbContext db)
        {
            db.Database.EnsureCreated();

            if (!db.Usuarios.Any())
            {
                db.Usuarios.Add(new Usuario
                {
                    Nome = "Administrador",
                    Email = "admin@eletrolnd.com",
                    SenhaHash = BCrypt.Net.BCrypt.HashPassword("123456")
                });
            }

            db.SaveChanges();
        }
    }
}
