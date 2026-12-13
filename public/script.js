
// ========================================
// NSCAR - CATÁLOGO E DETALHES
// ========================================


// ========================================
// ELEMENTOS HTML
// ========================================

const listaVeiculos = document.getElementById("listaVeiculos");
const campoPesquisa = document.getElementById("campoPesquisa");
const formPesquisa = document.getElementById("formPesquisa");
const tituloVeiculos = document.getElementById("titulo-veiculos");
const contadorVeiculos = document.getElementById("contador-veiculos");
const mensagemSemResultados = document.getElementById("mensagemSemResultados");
const detalhesVeiculo = document.getElementById("detalhesVeiculo");


// ========================================
// VARIÁVEIS
// ========================================

let carros = [];
let categoriaSelecionada = "todos";
let termoPesquisa = "";


// ========================================
// IMAGENS DOS VEÍCULOS
// ========================================

const imagensCarros = {
    "Gol": "imagens/carros/gol.jpg",
    "Onix": "imagens/carros/onix.jpg",
    "HB20": "imagens/carros/hb20.jpg",
    "Civic": "imagens/carros/civic.jpg",
    "Corolla": "imagens/carros/corolla.jpg",
    "Porsche 911": "imagens/carros/porche-911.jpg",
    "BMW M4 Competition": "imagens/carros/m4-competition.jpg",
    "Nissan GT-R R35": "imagens/carros/gtr-r35.jpg"
};


// ========================================
// FORMATAR PREÇO
// ========================================

function formatarPreco(preco) {
    return Number(preco || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


// ========================================
// NORMALIZAR TEXTO
// ========================================

function normalizarTexto(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}


// ========================================
// OBTER IMAGEM DO VEÍCULO
// ========================================

function obterImagem(carro) {
    return carro.imagem || imagensCarros[carro.modelo] || "imagens/sem-imagem.png";
}


// ========================================
// BUSCAR VEÍCULOS NO BANCO
// ========================================

async function buscarCarros() {
    try {
        const resposta = await fetch("/api/carros");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar veículos.");
        }

        carros = await resposta.json();

        mostrarProdutos();

    } catch (erro) {
        console.error("Erro ao buscar veículos:", erro);

        if (listaVeiculos) {
            listaVeiculos.innerHTML = `
                <p class="text-danger">
                    Não foi possível carregar os veículos.
                </p>
            `;
        }
    }
}


// ========================================
// CRIAR CARD DO VEÍCULO
// ========================================

function criarCard(carro) {
    const card = document.createElement("a");

    card.className = "modelo-card carro";

    card.href = `detalhes.html?id=${encodeURIComponent(carro.idcarros)}`;

    card.setAttribute(
        "aria-label",
        `Ver detalhes de ${carro.marca} ${carro.modelo}`
    );

    const imagemHTML = document.createElement("img");

    imagemHTML.className = "modelo-img";
    imagemHTML.alt = `${carro.marca} ${carro.modelo}`;
    imagemHTML.loading = "lazy";
    imagemHTML.src = obterImagem(carro);

    imagemHTML.onerror = function () {
        this.onerror = null;
        this.src = "imagens/sem-imagem.png";
    };

    const conteudo = document.createElement("div");
    conteudo.className = "modelo-info";

    const marca = document.createElement("p");
    marca.className = "modelo-marca";
    marca.textContent = carro.marca || "";

    const modelo = document.createElement("h4");
    modelo.className = "modelo-nome";
    modelo.textContent = carro.modelo || "";

    const ano = document.createElement("p");
    ano.className = "modelo-ano";
    ano.textContent = `Ano: ${carro.ano || "-"}`;

    const quilometragem = document.createElement("p");
    quilometragem.className = "modelo-km";
    quilometragem.textContent =
        `${Number(carro.quilometragem || 0).toLocaleString("pt-BR")} km`;

    const preco = document.createElement("h5");
    preco.className = "modelo-preco";
    preco.textContent = formatarPreco(carro.preco);

    const categorias = document.createElement("p");
    categorias.className = "modelo-categorias";
    categorias.textContent = carro.categorias || "";

    conteudo.appendChild(marca);
    conteudo.appendChild(modelo);
    conteudo.appendChild(ano);
    conteudo.appendChild(quilometragem);
    conteudo.appendChild(preco);
    conteudo.appendChild(categorias);

    card.appendChild(imagemHTML);
    card.appendChild(conteudo);

    return card;
}


// ========================================
// EXIBIR VEÍCULOS
// ========================================

function mostrarProdutos() {
    if (!listaVeiculos) return;

    listaVeiculos.innerHTML = "";

    let resultado = [...carros];

    if (categoriaSelecionada !== "todos") {
        resultado = resultado.filter(carro => {
            const categorias = normalizarTexto(carro.categorias);

            return categorias
                .split(",")
                .map(categoria => categoria.trim())
                .includes(normalizarTexto(categoriaSelecionada));
        });
    }

    if (termoPesquisa) {
        const termos = normalizarTexto(termoPesquisa)
            .split(/\s+/)
            .filter(Boolean);

        resultado = resultado.filter(carro => {

            const dadosCarro = normalizarTexto(
                `${carro.marca} ${carro.modelo} ${carro.ano}`
            );

            return termos.every(termo =>
                dadosCarro.includes(termo)
            );

        });
    }

    if (contadorVeiculos) {
        contadorVeiculos.textContent =
            `${resultado.length} veículo(s) encontrado(s)`;
    }

    if (resultado.length === 0) {
        if (mensagemSemResultados) {
            mensagemSemResultados.classList.remove("d-none");
        }

        return;
    }

    if (mensagemSemResultados) {
        mensagemSemResultados.classList.add("d-none");
    }

    resultado.forEach(carro => {
        listaVeiculos.appendChild(criarCard(carro));
    });
}


// ========================================
// CARREGAR CATEGORIAS
// ========================================

async function carregarCategorias() {
    try {
        const resposta = await fetch("/api/categorias");

        if (!resposta.ok) {
            throw new Error("Erro ao carregar categorias.");
        }

        const categorias = await resposta.json();

        const menuCategorias = document.querySelector(
            "#navbarCategorias + .dropdown-menu"
        );

        if (!menuCategorias) return;

        menuCategorias.innerHTML = "";

        const itemTodos = document.createElement("li");
        const linkTodos = document.createElement("a");

        linkTodos.className = "dropdown-item";
        linkTodos.href = "#";
        linkTodos.textContent = "Todos os veículos";
        linkTodos.dataset.categoria = "todos";

        itemTodos.appendChild(linkTodos);
        menuCategorias.appendChild(itemTodos);

        categorias.forEach(categoria => {
            const item = document.createElement("li");
            const link = document.createElement("a");

            link.className = "dropdown-item";
            link.href = "#";
            link.textContent = categoria.nome_tipo;
            link.dataset.categoria = categoria.nome_tipo;

            item.appendChild(link);
            menuCategorias.appendChild(item);
        });

    } catch (erro) {
        console.error("Erro ao carregar categorias:", erro);
    }
}


// ========================================
// FILTRO DOS BOTÕES DE CATEGORIA
// ========================================

document.querySelectorAll(".categoria-btn").forEach(botao => {
    botao.addEventListener("click", function () {
        categoriaSelecionada = this.dataset.categoria;

        termoPesquisa = "";

        if (campoPesquisa) {
            campoPesquisa.value = "";
        }

        document.querySelectorAll(".categoria-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        if (tituloVeiculos) {
            tituloVeiculos.textContent = this.textContent.trim();
        }

        mostrarProdutos();
    });
});


// ========================================
// FILTRO DO MENU DE CATEGORIAS
// ========================================

document.addEventListener("click", function (evento) {
    const link = evento.target.closest("[data-categoria]");

    if (!link) return;

    evento.preventDefault();

    categoriaSelecionada = link.dataset.categoria;
    termoPesquisa = "";

    if (campoPesquisa) {
        campoPesquisa.value = "";
    }

    document.querySelectorAll(".categoria-btn").forEach(botao => {
        botao.classList.remove("active");
    });

    if (tituloVeiculos) {
        tituloVeiculos.textContent =
            categoriaSelecionada === "todos"
                ? "Todos os veículos"
                : link.textContent.trim();
    }

    mostrarProdutos();
});


// ========================================
// PESQUISAR VEÍCULOS
// ========================================

if (formPesquisa) {
    formPesquisa.addEventListener("submit", function (evento) {
        evento.preventDefault();

        termoPesquisa = normalizarTexto(campoPesquisa.value);
        categoriaSelecionada = "todos";

        if (tituloVeiculos) {
            tituloVeiculos.textContent = termoPesquisa
                ? `Pesquisa: ${campoPesquisa.value}`
                : "Todos os veículos";
        }

        document.querySelectorAll(".categoria-btn").forEach(botao => {
            botao.classList.remove("active");
        });

        mostrarProdutos();
    });
}


// ========================================
// PESQUISA AUTOMÁTICA
// ========================================

if (campoPesquisa) {
    campoPesquisa.addEventListener("input", function () {
        termoPesquisa = normalizarTexto(this.value);
        categoriaSelecionada = "todos";

        if (tituloVeiculos) {
            tituloVeiculos.textContent = termoPesquisa
                ? `Pesquisa: ${this.value}`
                : "Todos os veículos";
        }

        mostrarProdutos();
    });
}


// ========================================
// VERIFICAR ADMINISTRADOR
// ========================================

async function verificarAdmin() {
    try {
        const resposta = await fetch("/api/admin/me");

        const dados = await resposta.json();

        const menuAdicionar = document.getElementById("menuAdicionar");

        if (menuAdicionar) {
            menuAdicionar.style.display = dados.admin ? "block" : "none";
        }

    } catch (erro) {
        console.error("Erro ao verificar administrador:", erro);
    }
}


// ========================================
// CARREGAR DETALHES DO VEÍCULO
// ========================================

async function iniciarDetalhes() {
    const parametros = new URLSearchParams(window.location.search);

    const id = parametros.get("id");

    if (!id) {
        detalhesVeiculo.innerHTML = `
            <div class="alert alert-danger">
                Nenhum veículo foi selecionado.
            </div>
        `;
        return;
    }

    try {
        const resposta = await fetch(`/api/carros/${encodeURIComponent(id)}`);

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar os dados do veículo.");
        }

        const carro = await resposta.json();

        if (!carro || !carro.idcarros) {
            throw new Error("Veículo não encontrado.");
        }

        const imagem = obterImagem(carro);

        detalhesVeiculo.innerHTML = `
            <div class="row g-4 align-items-start">

                <div class="col-lg-7">
                    <img
                        id="imagemDetalhes"
                        src="${imagem}"
                        alt="${carro.marca || ""} ${carro.modelo || ""}"
                        class="img-fluid rounded shadow-sm"
                        style="width:100%; height:420px; object-fit:contain; background:#f1f1f1;"
                    >
                </div>

                <div class="col-lg-5">

                    <h2 class="fw-bold">
                        ${carro.marca || ""} ${carro.modelo || ""}
                    </h2>

                    <h3 class="text-primary mb-4">
                        ${formatarPreco(carro.preco)}
                    </h3>

                    <hr>

                    <p><strong>Ano:</strong> ${carro.ano || "-"}</p>

                    <p>
                        <strong>Quilometragem:</strong>
                        ${Number(carro.quilometragem || 0).toLocaleString("pt-BR")} km
                    </p>

                    <p>
                        <strong>Combustível:</strong>
                        ${carro.combustivel || "-"}
                    </p>

                    <p>
                        <strong>Câmbio:</strong>
                        ${carro.cambio || "-"}
                    </p>

                    <p>
                        <strong>Categorias:</strong>
                        ${carro.categorias || "-"}
                    </p>

                    <a
    href="https://web.whatsapp.com/"
    target="_blank"
    rel="noopener noreferrer"
    class="btn-whatsapp"
>
    <i class="bi bi-whatsapp"></i>
    Tenho interesse neste veículo
</a>



                    

                </div>

            </div>
        `;

        const imagemDetalhes = document.getElementById("imagemDetalhes");

        imagemDetalhes.onerror = function () {
            this.onerror = null;
            this.src = "imagens/sem-imagem.png";
        };

    } catch (erro) {
        console.error("Erro ao carregar detalhes:", erro);

        detalhesVeiculo.innerHTML = `
            <div class="alert alert-danger">
                <h5>Não foi possível carregar este veículo.</h5>
                <p>${erro.message}</p>
                <a href="index.html" class="btn btn-dark">
                    Voltar aos veículos
                </a>
            </div>
        `;
    }
}


// ========================================
// INICIAR CATÁLOGO
// ========================================

async function iniciarSite() {
    await Promise.all([
        buscarCarros(),
        carregarCategorias(),
        verificarAdmin()
    ]);
}


// ========================================
// IDENTIFICAR A PÁGINA
// ========================================

if (detalhesVeiculo) {
    iniciarDetalhes();
} else if (listaVeiculos) {
    iniciarSite();
}
