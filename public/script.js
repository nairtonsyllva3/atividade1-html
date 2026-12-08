
// ========================================
// NSCAR - INTEGRAÇÃO COM MYSQL
// ========================================

const ENDERECO_API = "/api/carros";

const WHATSAPP_NUMERO = "5588999999999";

// Veículos recebidos do banco
let carros = [];


// ========================================
// CAMINHOS DAS IMAGENS
// ========================================

const imagensCarros = {
    "SW4": "imagens/carros/sw4.jpg",
    "Corolla Altis": "imagens/carros/corolla-altis.jpg",
    "Corolla GLI": "imagens/carros/corolla-gli.jpg",
    "Golf GTI": "imagens/carros/golf-gti.jpg",
    "Polo GTI": "imagens/carros/polo.jpg",
    "Civic": "imagens/carros/honda-civic.jpg",
    "Lancer Evolution": "imagens/carros/lancer-evo.jpg"
};


// Logos das montadoras
const logosMarcas = {
    "Toyota": "imagens/marcas/toyota.png",
    "Volkswagen": "imagens/marcas/volkswagen.svg",
    "Honda": "imagens/marcas/honda.png",
    "Mitsubishi": "imagens/marcas/mitsubishi.png"
};


// ========================================
// FUNÇÕES AUXILIARES
// ========================================

// Evitar que dados do banco sejam interpretados como HTML
function escaparHTML(valor) {

    return String(valor ?? "").replace(/[&<>"']/g, caractere => {

        const entidades = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entidades[caractere];

    });

}


// Formatar preço
function formatarPreco(valor) {

    if (valor === null || valor === undefined || valor === "") {
        return "Preço sob consulta";
    }

    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

}


// Normalizar texto para pesquisa
function normalizar(texto) {

    return String(texto ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

}


// Obter categorias do veículo
function obterCategorias(carro) {

    if (Array.isArray(carro.categorias)) {
        return carro.categorias.map(normalizar);
    }

    return String(carro.categorias || "")
        .split(",")
        .map(normalizar)
        .filter(Boolean);

}


// ========================================
// CARREGAR VEÍCULOS DA API
// ========================================

async function buscarCarros() {

    const resposta = await fetch(ENDERECO_API);

    if (!resposta.ok) {
        throw new Error("Não foi possível consultar os veículos.");
    }

    carros = await resposta.json();

}


// ========================================
// CRIAR CARD
// ========================================

function criarCard(carro) {

    const card = document.createElement("a");

    card.className = "modelo-card carro";

    card.href = `detalhes.html?id=${encodeURIComponent(carro.idcarros)}`;

    card.setAttribute(
        "aria-label",
        `Ver detalhes de ${carro.marca} ${carro.modelo}`
    );


    const imagem = imagensCarros[carro.modelo] || "";

    const logo = logosMarcas[carro.marca] || "";


    card.innerHTML = `

        <!-- FOTO DO VEÍCULO -->
        <img
            src="${escaparHTML(imagem)}"
            class="carro-imagem"
            alt="${escaparHTML(carro.modelo)}"
            loading="lazy"
        >

        <!-- LOGO DA MONTADORA -->
        <img
            src="${escaparHTML(logo)}"
            class="marca-logo"
            alt="Logo ${escaparHTML(carro.marca)}"
            loading="lazy"
        >

        <!-- INFORMAÇÕES -->
        <div class="modelo-info">

            <span>${escaparHTML(carro.marca)}</span>

            <h4 class="card-title">
                ${escaparHTML(carro.modelo)}
            </h4>

            <p>
                ${formatarPreco(carro.preco)}
            </p>

            <span class="texto-detalhes">
                Ver detalhes →
            </span>

        </div>

    `;


    // Se a logo não for encontrada, esconder a imagem
    const imagemLogo = card.querySelector(".marca-logo");

    if (!logo) {
        imagemLogo.style.display = "none";
    } else {

        imagemLogo.addEventListener("error", () => {
            imagemLogo.style.display = "none";
        }, { once: true });

    }


    // Se a foto não for encontrada, esconder a imagem quebrada
    const fotoCarro = card.querySelector(".carro-imagem");

    if (!imagem) {
        fotoCarro.style.display = "none";
    } else {

        fotoCarro.addEventListener("error", () => {
            fotoCarro.style.display = "none";
        }, { once: true });

    }


    return card;

}


// ========================================
// CATÁLOGO, PESQUISA E CATEGORIAS
// ========================================

function iniciarCatalogo() {

    const lista = document.getElementById("listaVeiculos");

    if (!lista) return;

    const campoPesquisa =
        document.getElementById("campoPesquisa");

    const formulario =
        document.getElementById("formPesquisa");

    const titulo =
        document.getElementById("titulo-veiculos");

    const contador =
        document.getElementById("contador-veiculos");

    const mensagem =
        document.getElementById("mensagemSemResultados");

    const botoes =
        document.querySelectorAll("[data-categoria]");

    let categoriaAtiva = "todos";


    function aplicarFiltros() {

        const pesquisa = normalizar(
            campoPesquisa ? campoPesquisa.value : ""
        );

        // Filtrar os veículos
        const filtrados = carros.filter(carro => {

            const categorias = obterCategorias(carro);

            const pertenceCategoria =
                categoriaAtiva === "todos" ||
                categorias.includes(categoriaAtiva);

            const dados = normalizar([

                carro.marca,
                carro.modelo,
                carro.combustivel,
                carro.ano,
                carro.quilometragem,
                carro.preco,
                carro.categorias

            ].join(" "));

            const correspondePesquisa =
                dados.includes(pesquisa);

            return pertenceCategoria && correspondePesquisa;

        });


        // Limpar a lista
        lista.innerHTML = "";


        // Criar os novos cards
        filtrados.forEach(carro => {

            lista.appendChild(criarCard(carro));

        });


        // Atualizar contador
        if (contador) {

            contador.textContent =
                `${filtrados.length} veículos encontrados`;

        }


        // Atualizar mensagem
        if (mensagem) {

            mensagem.classList.toggle(
                "d-none",
                filtrados.length !== 0
            );

        }


        // Atualizar título
        if (titulo) {

            if (pesquisa) {

                titulo.textContent =
                    `Resultados para "${campoPesquisa.value}"`;

            } else {

                const nomes = {
                    todos: "Todos os veículos",
                    suv: "Veículos SUV",
                    hatch: "Veículos Hatch",
                    sedan: "Veículos Sedã",
                    esportivos: "Veículos esportivos",
                    "off-road": "Veículos Off-road"
                };

                titulo.textContent =
                    nomes[categoriaAtiva];

            }

        }

    }


    // Cliques nas categorias do menu e da página
    botoes.forEach(botao => {

        botao.addEventListener("click", event => {

            event.preventDefault();

            categoriaAtiva = botao.dataset.categoria;

            // Atualizar botão selecionado
            document.querySelectorAll(".categoria-btn")
                .forEach(item => {

                    item.classList.toggle(
                        "ativa",
                        item.dataset.categoria === categoriaAtiva
                    );

                });

            aplicarFiltros();

        });

    });


    // Pesquisa enquanto digita
    if (campoPesquisa) {

        campoPesquisa.addEventListener("input", aplicarFiltros);

    }


    // Botão pesquisar
    if (formulario) {

        formulario.addEventListener("submit", event => {

            event.preventDefault();

            aplicarFiltros();

        });

    }


    // Exibir todos os veículos
    aplicarFiltros();

}


// ========================================
// PÁGINA DE DETALHES DO VEÍCULO
// ========================================

async function iniciarDetalhes() {

    const area = document.getElementById("detalhesVeiculo");

    if (!area) return;

    const parametros =
        new URLSearchParams(window.location.search);

    const id = parametros.get("id");

    if (!id || !/^[1-9]\d*$/.test(id)) {

        area.textContent = "Identificador do veículo inválido.";

        return;

    }


    try {

        // Buscar o veículo específico no banco
        const resposta = await fetch(
            `${ENDERECO_API}/${encodeURIComponent(id)}`
        );

        if (!resposta.ok) {

            throw new Error(
                resposta.status === 404
                    ? "Veículo não encontrado."
                    : "Erro ao carregar os detalhes."
            );

        }

        const carro = await resposta.json();


        const imagem = imagensCarros[carro.modelo] || "";

        const logo = logosMarcas[carro.marca] || "";

        const categorias = obterCategorias(carro);


        // Dados que ainda não estão cadastrados no banco
        const ano = carro.ano || "Não informado";

        const km = carro.quilometragem === null
            ? "Não informada"
            : `${Number(carro.quilometragem).toLocaleString("pt-BR")} km`;

        const combustivel = carro.combustivel || "Não informado";


        // Criar mensagem para o WhatsApp
        const mensagemWhatsApp =
            `Olá! Tenho interesse no veículo ${carro.marca} ${carro.modelo}, anunciado por ${formatarPreco(carro.preco)}. Gostaria de mais informações.`;

        const linkWhatsApp =
            `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagemWhatsApp)}`;


        // Montar página de detalhes
        area.innerHTML = `

            <a href="index.html" class="link-voltar">
                ← Voltar para os veículos
            </a>

            <div class="detalhe-grid">

                <!-- FOTO DO CARRO -->
                <section class="galeria-carro">

                    <img
                        src="${escaparHTML(imagem)}"
                        alt="${escaparHTML(carro.modelo)}"
                        class="foto-principal"
                        id="fotoPrincipal"
                    >

                </section>


                <!-- INFORMAÇÕES DO CARRO -->
                <section class="caixa-informacoes">

                    ${logo ? `
                        <img
                            src="${escaparHTML(logo)}"
                            alt="Logo ${escaparHTML(carro.marca)}"
                            style="width:55px;height:55px;object-fit:contain;margin-bottom:15px;"
                        >
                    ` : ""}

                    <span class="badge text-bg-dark">
                        ${escaparHTML(categorias.join(" / ") || "Veículo")}
                    </span>

                    <h1 class="mt-3 fw-bold">
                        ${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}
                    </h1>

                    <div class="preco-detalhe">
                        ${formatarPreco(carro.preco)}
                    </div>

                    <hr>

                    <h5 class="fw-bold">Ficha técnica</h5>

                    <div class="tabela-caracteristicas">

                        <div class="caracteristica">
                            <small>Marca</small>
                            <strong>${escaparHTML(carro.marca)}</strong>
                        </div>

                        <div class="caracteristica">
                            <small>Modelo</small>
                            <strong>${escaparHTML(carro.modelo)}</strong>
                        </div>

                        <div class="caracteristica">
                            <small>Ano</small>
                            <strong>${escaparHTML(ano)}</strong>
                        </div>

                        <div class="caracteristica">
                            <small>Quilometragem</small>
                            <strong>${escaparHTML(km)}</strong>
                        </div>

                        <div class="caracteristica">
                            <small>Combustível</small>
                            <strong>${escaparHTML(combustivel)}</strong>
                        </div>

                        <div class="caracteristica">
                            <small>Categorias</small>
                            <strong>${escaparHTML(categorias.join(", "))}</strong>
                        </div>

                    </div>

                    <a
                        href="${linkWhatsApp}"
                        class="btn-whatsapp"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Conversar pelo WhatsApp
                    </a>

                </section>

            </div>


            <!-- DESCRIÇÃO -->
            <section class="caixa-informacoes mt-4">

                <h4 class="fw-bold">
                    Sobre este veículo
                </h4>

                <p class="text-muted mb-0">
                    Entre em contato com a NSCAR para consultar
                    a disponibilidade e as condições de pagamento
                    do ${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}.
                </p>

            </section>

        `;


        // Caso a foto não exista
        const foto = document.getElementById("fotoPrincipal");

        if (!imagem) {
            foto.style.display = "none";
        } else {

            foto.addEventListener("error", () => {
                foto.style.display = "none";
            }, { once: true });

        }


        document.title =
            `${carro.marca} ${carro.modelo} | NSCAR`;


    } catch (erro) {

        console.error("Erro nos detalhes:", erro);

        area.innerHTML = `

            <div class="alert alert-warning">

                ${escaparHTML(erro.message)}

                <br>

                <a href="index.html">
                    Voltar para os veículos
                </a>

            </div>

        `;

    }

}


// ========================================
// INICIALIZAÇÃO DO SITE
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const lista =
        document.getElementById("listaVeiculos");

    const areaDetalhes =
        document.getElementById("detalhesVeiculo");


    // PÁGINA INICIAL
    if (lista) {

        try {

            await buscarCarros();

            iniciarCatalogo();

        } catch (erro) {

            console.error("Erro ao carregar catálogo:", erro);

            lista.innerHTML = `
                <p class="alert alert-danger">
                    Não foi possível carregar os veículos.
                    Confira se o servidor e o banco de dados estão funcionando.
                </p>
            `;

        }

    }


    // PÁGINA INDIVIDUAL
    if (areaDetalhes) {

        await iniciarDetalhes();

    }

});
