
// ========================================
// PAINEL ADMINISTRATIVO NSCAR
// ========================================

const formCarro = document.getElementById("formCarro");
const formCategoria = document.getElementById("formCategoria");

const tabelaVeiculos = document.getElementById("tabelaVeiculos");
const tabelaCategorias = document.getElementById("tabelaCategorias");
const listaCategorias = document.getElementById("listaCategorias");

const inputImagem = document.getElementById("imagem");
const previewImagem = document.getElementById("previewImagem");

const botaoSalvarCarro = document.getElementById("botaoSalvarCarro");
const botaoCancelarEdicao = document.getElementById("botaoCancelarEdicao");
const botaoAtualizarLista = document.getElementById("botaoAtualizarLista");
const botaoSair = document.getElementById("botaoSair");

let categoriasDisponiveis = [];
let urlImagemTemporaria = null;


// ========================================
// VERIFICAR SE É ADMINISTRADOR
// ========================================

async function verificarAdmin() {
    try {
        const resposta = await fetch("/api/admin/me");
        const dados = await resposta.json();

        if (!resposta.ok || !dados.admin) {
            alert("Você precisa entrar como administrador.");
            window.location.href = "login.html";
            return false;
        }

        return true;

    } catch (erro) {
        console.error(erro);
        alert("Não foi possível verificar o acesso.");
        return false;
    }
}


// ========================================
// CARREGAR CATEGORIAS NOS CHECKBOXES
// ========================================

async function carregarCategorias(idsSelecionados = []) {
    try {
        const resposta = await fetch("/api/admin/categorias");

        if (!resposta.ok) {
            throw new Error("Erro ao carregar categorias.");
        }

        categoriasDisponiveis = await resposta.json();

        listaCategorias.innerHTML = "";

        if (categoriasDisponiveis.length === 0) {
            listaCategorias.textContent = "Nenhuma categoria cadastrada.";
            return;
        }

        categoriasDisponiveis.forEach(categoria => {
            const id = categoria.idTipo_carros;

            const selecionado = idsSelecionados.some(
                valor => Number(valor) === Number(id)
            );

            const label = document.createElement("label");
            label.className = "form-check d-flex align-items-center gap-2";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "form-check-input";
            checkbox.value = id;
            checkbox.checked = selecionado;

            const texto = document.createElement("span");
            texto.textContent = categoria.nome_tipo;

            label.appendChild(checkbox);
            label.appendChild(texto);

            listaCategorias.appendChild(label);
        });

    } catch (erro) {
        console.error(erro);
        listaCategorias.textContent = "Erro ao carregar categorias.";
    }
}


// ========================================
// OBTER CATEGORIAS SELECIONADAS
// ========================================

function obterCategoriasSelecionadas() {
    const selecionadas = listaCategorias.querySelectorAll(
        'input[type="checkbox"]:checked'
    );

    return Array.from(selecionadas).map(item => Number(item.value));
}


// ========================================
// LISTAR CATEGORIAS CADASTRADAS
// ========================================

async function carregarTabelaCategorias() {
    try {
        const resposta = await fetch("/api/admin/categorias");

        if (!resposta.ok) {
            throw new Error("Erro ao carregar categorias.");
        }

        const categorias = await resposta.json();

        tabelaCategorias.innerHTML = "";

        if (categorias.length === 0) {
            tabelaCategorias.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center">
                        Nenhuma categoria cadastrada.
                    </td>
                </tr>
            `;
            return;
        }

        categorias.forEach(categoria => {
            const linha = document.createElement("tr");

            const colunaId = document.createElement("td");
            colunaId.textContent = categoria.idTipo_carros;

            const colunaNome = document.createElement("td");
            colunaNome.textContent = categoria.nome_tipo;

            const colunaDescricao = document.createElement("td");
            colunaDescricao.textContent = categoria.descricao || "-";

            const colunaAcoes = document.createElement("td");

            const botaoEditar = document.createElement("button");
            botaoEditar.type = "button";
            botaoEditar.className = "btn btn-warning btn-sm me-2";
            botaoEditar.textContent = "Editar";

            botaoEditar.addEventListener("click", () => {
                editarCategoria(categoria);
            });

            const botaoExcluir = document.createElement("button");
            botaoExcluir.type = "button";
            botaoExcluir.className = "btn btn-danger btn-sm";
            botaoExcluir.textContent = "Excluir";

            botaoExcluir.addEventListener("click", () => {
                excluirCategoria(categoria.idTipo_carros);
            });

            colunaAcoes.appendChild(botaoEditar);
            colunaAcoes.appendChild(botaoExcluir);

            linha.appendChild(colunaId);
            linha.appendChild(colunaNome);
            linha.appendChild(colunaDescricao);
            linha.appendChild(colunaAcoes);

            tabelaCategorias.appendChild(linha);
        });

    } catch (erro) {
        console.error("Erro ao listar categorias:", erro);

        tabelaCategorias.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-danger">
                    Erro ao carregar categorias.
                </td>
            </tr>
        `;
    }
}


// ========================================
// EDITAR CATEGORIA
// ========================================

async function editarCategoria(categoria) {
    const novoNome = prompt(
        "Digite o novo nome da categoria:",
        categoria.nome_tipo
    );

    if (novoNome === null) return;

    if (!novoNome.trim()) {
        alert("O nome da categoria não pode ficar vazio.");
        return;
    }

    const novaDescricao = prompt(
        "Digite a nova descrição:",
        categoria.descricao || ""
    );

    if (novaDescricao === null) return;

    try {
        const resposta = await fetch(
            `/api/admin/categorias/${categoria.idTipo_carros}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nome_tipo: novoNome.trim(),
                    descricao: novaDescricao.trim()
                })
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || dados.mensagem || "Erro ao editar categoria."
            );
        }

        alert("Categoria atualizada com sucesso!");

        await carregarTabelaCategorias();
        await carregarCategorias();
        await carregarVeiculos();

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
}


// ========================================
// EXCLUIR CATEGORIA
// ========================================

async function excluirCategoria(id) {
    const confirmar = confirm(
        "Tem certeza que deseja excluir esta categoria?"
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(
            `/api/admin/categorias/${id}`,
            {
                method: "DELETE"
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || dados.mensagem || "Erro ao excluir categoria."
            );
        }

        alert("Categoria excluída com sucesso!");

        await carregarTabelaCategorias();
        await carregarCategorias();
        await carregarVeiculos();

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
}


// ========================================
// PRÉ-VISUALIZAÇÃO DA IMAGEM
// ========================================

inputImagem.addEventListener("change", function () {
    const arquivo = this.files[0];

    if (urlImagemTemporaria) {
        URL.revokeObjectURL(urlImagemTemporaria);
        urlImagemTemporaria = null;
    }

    if (!arquivo) {
        previewImagem.src = "";
        previewImagem.style.display = "none";
        return;
    }

    const formatosPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!formatosPermitidos.includes(arquivo.type)) {
        alert("Selecione uma imagem JPG, PNG ou WEBP.");

        this.value = "";
        previewImagem.style.display = "none";
        return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
        alert("A imagem deve ter no máximo 5 MB.");

        this.value = "";
        previewImagem.style.display = "none";
        return;
    }

    urlImagemTemporaria = URL.createObjectURL(arquivo);

    previewImagem.src = urlImagemTemporaria;
    previewImagem.style.display = "block";
});


// ========================================
// LIMPAR FORMULÁRIO DE VEÍCULO
// ========================================

function limparFormulario() {
    formCarro.reset();

    document.getElementById("idcarros").value = "";

    botaoSalvarCarro.textContent = "Salvar veículo";
    botaoCancelarEdicao.style.display = "none";

    if (urlImagemTemporaria) {
        URL.revokeObjectURL(urlImagemTemporaria);
        urlImagemTemporaria = null;
    }

    previewImagem.src = "";
    previewImagem.style.display = "none";

    carregarCategorias();
}


// ========================================
// CADASTRAR OU EDITAR VEÍCULO
// ========================================

formCarro.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const id = document.getElementById("idcarros").value;
    const categorias = obterCategoriasSelecionadas();

    if (categorias.length === 0) {
        alert("Selecione pelo menos uma categoria.");
        return;
    }

    const formData = new FormData();

    formData.append("marca", document.getElementById("marca").value);
    formData.append("modelo", document.getElementById("modelo").value);
    formData.append("ano", document.getElementById("ano").value);
    formData.append("preco", document.getElementById("preco").value);

    formData.append(
        "quilometragem",
        document.getElementById("quilometragem").value
    );

    formData.append(
        "combustivel",
        document.getElementById("combustivel").value
    );

    formData.append("cambio", document.getElementById("cambio").value);
    formData.append("categorias", JSON.stringify(categorias));

    if (inputImagem.files.length > 0) {
        formData.append("imagem", inputImagem.files[0]);
    }

    const metodo = id ? "PUT" : "POST";

    const url = id
        ? `/api/admin/carros/${id}`
        : "/api/admin/carros";

    try {
        botaoSalvarCarro.disabled = true;
        botaoSalvarCarro.textContent = "Salvando...";

        const resposta = await fetch(url, {
            method: metodo,
            body: formData
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || dados.mensagem || "Erro ao salvar veículo."
            );
        }

        alert(id
            ? "Veículo atualizado com sucesso!"
            : "Veículo cadastrado com sucesso!"
        );

        limparFormulario();

        await carregarVeiculos();

    } catch (erro) {
        console.error("Erro ao salvar veículo:", erro);
        alert(erro.message);

    } finally {
        botaoSalvarCarro.disabled = false;

        botaoSalvarCarro.textContent =
            document.getElementById("idcarros").value
                ? "Atualizar veículo"
                : "Salvar veículo";
    }
});


// ========================================
// CADASTRAR CATEGORIA
// ========================================

formCategoria.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome_tipo").value.trim();
    const descricao = document.getElementById("descricao").value.trim();

    if (!nome) {
        alert("Digite o nome da categoria.");
        return;
    }

    try {
        const resposta = await fetch("/api/admin/categorias", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome_tipo: nome,
                descricao: descricao
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || dados.mensagem || "Erro ao cadastrar categoria."
            );
        }

        alert("Categoria cadastrada com sucesso!");

        formCategoria.reset();

        await carregarCategorias();
        await carregarTabelaCategorias();
        await carregarVeiculos();

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
});


// ========================================
// CARREGAR VEÍCULOS
// ========================================

async function carregarVeiculos() {
    try {
        const resposta = await fetch("/api/admin/carros");

        if (!resposta.ok) {
            throw new Error("Erro ao carregar veículos.");
        }

        const carros = await resposta.json();

        tabelaVeiculos.innerHTML = "";

        if (carros.length === 0) {
            tabelaVeiculos.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">
                        Nenhum veículo cadastrado.
                    </td>
                </tr>
            `;
            return;
        }

        carros.forEach(carro => {
            const linha = document.createElement("tr");

            const imagem = carro.imagem
                ? `<img src="${carro.imagem}" alt="Veículo" width="90" height="60" style="object-fit:cover;">`
                : "Sem imagem";

            linha.innerHTML = `
                <td>${carro.idcarros}</td>
                <td>${imagem}</td>
                <td>${carro.marca} ${carro.modelo}</td>
                <td>${carro.ano ?? "-"}</td>
                <td>
                    ${Number(carro.preco).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL"
                    })}
                </td>
                <td>${carro.categorias || "-"}</td>
                <td>
                    <button
                        class="btn btn-warning btn-sm mb-1"
                        onclick="editarCarro(${carro.idcarros})"
                    >
                        Editar
                    </button>

                    <button
                        class="btn btn-danger btn-sm mb-1"
                        onclick="excluirCarro(${carro.idcarros})"
                    >
                        Excluir
                    </button>
                </td>
            `;

            tabelaVeiculos.appendChild(linha);
        });

    } catch (erro) {
        console.error("Erro ao carregar veículos:", erro);

        tabelaVeiculos.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    Erro ao carregar veículos.
                </td>
            </tr>
        `;
    }
}


// ========================================
// EDITAR VEÍCULO
// ========================================

async function editarCarro(id) {
    try {
        const resposta = await fetch(`/api/carros/${id}`);

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar o veículo.");
        }

        const carro = await resposta.json();

        document.getElementById("idcarros").value = carro.idcarros;
        document.getElementById("marca").value = carro.marca || "";
        document.getElementById("modelo").value = carro.modelo || "";
        document.getElementById("ano").value = carro.ano || "";
        document.getElementById("preco").value = carro.preco || "";

        document.getElementById("quilometragem").value =
            carro.quilometragem ?? "";

        document.getElementById("combustivel").value =
            carro.combustivel || "";

        document.getElementById("cambio").value = carro.cambio || "";

        inputImagem.value = "";

        if (urlImagemTemporaria) {
            URL.revokeObjectURL(urlImagemTemporaria);
            urlImagemTemporaria = null;
        }

        if (carro.imagem) {
            previewImagem.src = carro.imagem;
            previewImagem.style.display = "block";
        } else {
            previewImagem.src = "";
            previewImagem.style.display = "none";
        }

        const idsCategorias = Array.isArray(carro.categorias)
            ? carro.categorias.map(categoria =>
                typeof categoria === "object"
                    ? categoria.idTipo_carros
                    : categoria
            )
            : [];

        await carregarCategorias(idsCategorias);

        botaoSalvarCarro.textContent = "Atualizar veículo";
        botaoCancelarEdicao.style.display = "inline-block";

        formCarro.scrollIntoView({
            behavior: "smooth"
        });

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
}


// ========================================
// EXCLUIR VEÍCULO
// ========================================

async function excluirCarro(id) {
    const confirmar = confirm(
        "Tem certeza que deseja excluir este veículo?"
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(`/api/admin/carros/${id}`, {
            method: "DELETE"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || dados.mensagem || "Erro ao excluir veículo."
            );
        }

        alert("Veículo excluído com sucesso!");

        await carregarVeiculos();

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
}


// ========================================
// CANCELAR EDIÇÃO
// ========================================

botaoCancelarEdicao.addEventListener("click", limparFormulario);


// ========================================
// ATUALIZAR LISTA DE VEÍCULOS
// ========================================

botaoAtualizarLista.addEventListener("click", carregarVeiculos);


// ========================================
// SAIR DO PAINEL
// ========================================

botaoSair.addEventListener("click", async function () {
    try {
        const resposta = await fetch("/api/admin/logout", {
            method: "POST"
        });

        if (!resposta.ok) {
            throw new Error("Erro ao encerrar a sessão.");
        }

        window.location.href = "login.html";

    } catch (erro) {
        console.error(erro);
        alert("Não foi possível sair.");
    }
});

// ========================================
// INICIAR PAINEL
// ========================================

async function iniciarPainel() {
    const autorizado = await verificarAdmin();

    if (!autorizado) {
        return;
    }

    await carregarCategorias();
    await carregarTabelaCategorias();
    await carregarVeiculos();
}

iniciarPainel();
