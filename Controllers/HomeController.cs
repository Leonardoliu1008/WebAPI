using Microsoft.AspNetCore.Mvc;

namespace EletroLnd.Api.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index() => View();
    }
}
