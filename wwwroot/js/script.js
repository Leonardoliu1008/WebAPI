// =========================
// 🔹 VARIÁVEIS GLOBAIS
// =========================
const apiProdutos = "/api/Produtos";
const apiPedidos = "/api/Orders";
const btnLogin = document.getElementById("btnOpenLogin");
const cardContainer = document.getElementById("cardContainer");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const cartButton = document.getElementById("cartButton");
const cartSidebar = document.getElementById("cartSidebar");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const clearCart = document.getElementById("clearCart");
const checkout = document.getElementById("checkout");
const cartCount = document.getElementById("cartCount");

let carrinho = [];
let produtosCache = [];

// =========================
// 🔹 BOTÃO LOGIN / LOGOUT
// =========================
function atualizarBotaoLogin() {
    const nomeUsuario = localStorage.getItem("username");

    if (btnLogin) {
        if (nomeUsuario) {
            btnLogin.textContent = `Sair (${nomeUsuario})`;
            btnLogin.onclick = () => {
                localStorage.removeItem("username");
                localStorage.removeItem("email");
                alert("Você saiu da conta!");
                window.location.href = "index.html";
            };
        } else {
            btnLogin.textContent = "Login";
            btnLogin.onclick = () => {
                window.location.href = "login.html";
            };
        }
    }
}

// =========================
// 🔹 CARREGAR PRODUTOS
// =========================
async function carregarProdutos() {
    try {
        const response = await fetch(apiProdutos);
        const produtos = await response.json();
        produtosCache = produtos; // ✅ salva para a busca funcionar

        renderizarProdutos(produtos);
    } catch (error) {
        console.error("Erro ao carregar produtos:", error);
        cardContainer.innerHTML = "<p style='color:red;'>Erro ao carregar produtos.</p>";
    }
}

function renderizarProdutos(lista) {


    cardContainer.innerHTML = lista
        .map(
            (p) => `
      <div class="card-item" data-nome="${p.nome.toLowerCase()}">
        <img src="${p.imagemUrl}" alt="${p.nome}">
        <div class="card-content">
          <h3>${p.nome}</h3>
          <p>${p.descricao}</p>
          <strong>R$ ${p.preco.toFixed(2).replace(".", ",")}</strong><br>
          <button class="btnComprar">Comprar</button>
        </div>
      </div>`
        )
        .join("");

    // Reanexa eventos de compra

    document.querySelectorAll(".btnComprar").forEach((botao) => {
        botao.addEventListener("click", (e) => {
            const nomeUsuario = localStorage.getItem("username");
            if (!nomeUsuario) {
                window.location.href = "login.html";
                return;
            }

            const card = e.target.closest(".card-item");
            const nome = card.querySelector("h3").textContent;
            const preco = parseFloat(
                card.querySelector("strong")
                    .textContent.replace("R$", "")
                    .replace(".", "")
                    .replace(",", ".")
            );
            const imagem = card.querySelector("img")?.getAttribute("src") || "Img/default.png";

            const produtoOriginal = produtosCache.find(p => p.nome === nome);
            const imagemFinal = produtoOriginal?.imagemUrl || imagem;

            const existente = carrinho.find((p) => p.nome === nome);
            if (existente) {
                existente.quantidade++;
            } else {
                carrinho.push({
                    nome,
                    preco,
                    quantidade: 1,
                    imagem: imagemFinal
                });
            }

            salvarCarrinho();
            atualizarCarrinho();
            abrirCarrinho();
        });
    });


}

// =========================
// 🔹 FUNÇÃO DE BUSCA
// =========================
function filtrarProdutos() {
    const termo = searchInput.value.toLowerCase().trim();

    if (termo === "") {
        renderizarProdutos(produtosCache);
        return;
    }

    const filtrados = produtosCache.filter(
        (p) =>
            p.nome.toLowerCase().includes(termo) ||
            p.descricao.toLowerCase().includes(termo)
    );

    if (filtrados.length > 0) {
        renderizarProdutos(filtrados);
    } else {
        cardContainer.innerHTML = `<p style="color:red; text-align:center;">Nenhum produto encontrado </p>`;
    }
}

if (searchButton && searchInput) {
    searchButton.addEventListener("click", filtrarProdutos);
    searchInput.addEventListener("keyup", filtrarProdutos);
}

// =========================
// 🔹 CARRINHO DE COMPRAS
// =========================
function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function carregarCarrinho() {
    const raw = localStorage.getItem('carrinho');
    carrinho = raw ? JSON.parse(raw) : [];
}

// =========================
// atualizarCarrinho 
// =========================
function atualizarCarrinho() {
    cartItems.innerHTML = "";
    let total = 0;
    let totalQtd = 0;

    carrinho.forEach((item, index) => {
        const precoUnit = Number(item.preco) || 0;
        const qtd = Number(item.quantidade) || 1;
        const subtotal = precoUnit * qtd;

        total += subtotal;
        totalQtd += qtd;

        const li = document.createElement("li");
        li.className = "cart-item";
        li.innerHTML = `
      <div class="cart-item">
        <img src="${item.imagem || 'Img/default.png'}" alt="${item.nome}" class="cart-img">
        <div class="cart-info">
          <h4>${item.nome}</h4>
          <p>R$ ${subtotal.toFixed(2).replace('.', ',')}</p>
          <div class="qtd-controle">
            <button class="menos" data-index="${index}">−</button>
            <span class="qtd-display">${qtd}</span>
            <button class="mais" data-index="${index}">+</button>
          </div>
        </div>
        <button class="removeItem" data-index="${index}">❌</button>
      </div>
    `;
        cartItems.appendChild(li);
    });

    cartTotal.textContent = `Total: R$ ${total.toFixed(2).replace('.', ',')}`;
    cartCount.textContent = totalQtd;
    salvarCarrinho();
}


cartItems.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const indexAttr = btn.dataset.index;
    const index = typeof indexAttr !== 'undefined' ? Number(indexAttr) : NaN;
    if (Number.isNaN(index)) return; 

    if (btn.classList.contains('mais')) {
        if (!carrinho[index]) return;
        carrinho[index].quantidade = (Number(carrinho[index].quantidade) || 0) + 1;
        salvarCarrinho();
        atualizarCarrinho();
        return;
    }

    if (btn.classList.contains('menos')) {
        if (!carrinho[index]) return;
        const current = Number(carrinho[index].quantidade) || 1;
        if (current > 1) {
            carrinho[index].quantidade = current - 1;
        } else {
            carrinho.splice(index, 1);
        }
        salvarCarrinho();
        atualizarCarrinho();
        return;
    }

    if (btn.classList.contains('removeItem')) {
        if (!carrinho[index]) return;
        carrinho.splice(index, 1);
        salvarCarrinho();
        atualizarCarrinho();
        return;
    }
});



// =========================
// 🔹 ABRIR / FECHAR CARRINHO
// =========================
function abrirCarrinho() {
    cartSidebar.classList.add("open");
}

cartButton.addEventListener("click", abrirCarrinho);
closeCart.addEventListener("click", () => cartSidebar.classList.remove("open"));
clearCart.addEventListener("click", () => {
    carrinho = [];
    atualizarCarrinho();
});

// =========================
// 🔹 FINALIZAR COMPRA
// =========================
checkout.addEventListener("click", async () => {
    const nomeUsuario = localStorage.getItem("username");
    if (!nomeUsuario) {
        alert("Você precisa estar logado para finalizar a compra!");
        window.location.href = "login.html";
        return;
    }

    if (carrinho.length === 0) return alert("Seu carrinho está vazio!");

    const total = carrinho.reduce((s, i) => s + i.preco * i.quantidade, 0);
    const pedido = {    
        usuario: nomeUsuario,
        total: total,
        itensJson: JSON.stringify(carrinho)
    };

    try {
        const response = await fetch(apiPedidos, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pedido)
        });
        if (response.ok) {
            alert("✅ Compra finalizada com sucesso!");
            carrinho = [];
            atualizarCarrinho();
            cartSidebar.classList.remove("open");
        } else {
            alert("❌ Erro ao salvar pedido!");
        }
    } catch {
        alert("🚨 Falha ao enviar pedido!");
    }
});

// =========================
// 🔹 INICIALIZAÇÃO
// =========================
document.addEventListener("DOMContentLoaded", () => {
    atualizarBotaoLogin();
    carregarCarrinho(); 
    carregarProdutos();
    atualizarCarrinho(); 
});

