
// Capturar os elementos do HTML
const searchInput = document.getElementById("searchInput");
const addInput = document.getElementById("addInput");
const botaoAdicionar = document.getElementById("botao-adicionar");
const listaItens = document.getElementById("lista-itens");

// Criar uma lista para armazenar os produtos
let produtos = [];

// Função para mostrar os produtos na tela
function mostrarProdutos(lista = produtos) {

    // Limpar a lista antes de atualizar
    listaItens.innerHTML = "";

    // Percorrer todos os produtos
    lista.forEach((produto) => {

        // Criar um item da lista
        const li = document.createElement("li");

        // Criar o nome do produto
        const nome = document.createElement("span");
        nome.textContent = produto;

        // Criar botão de remover
        const botaoRemover = document.createElement("button");
        botaoRemover.textContent = "Remover";
        botaoRemover.classList.add("botao-remover");

        // Adicionar evento ao botão remover
        botaoRemover.addEventListener("click", function() {

            produtos = produtos.filter(item => item !== produto);

            mostrarProdutos();
        });

        // Adicionar elementos ao item da lista
        li.appendChild(nome);
        li.appendChild(botaoRemover);

        // Adicionar item na lista HTML
        listaItens.appendChild(li);

    });
}

// Função para adicionar produtos
function adicionarProduto() {

    // Capturar o texto digitado
    const nomeProduto = addInput.value.trim();

    // Verificar se o campo está vazio
    if (nomeProduto === "") {
        alert("Digite o nome de um produto!");
        return;
    }

    // Verificar se o produto já existe
    const existe = produtos.some(
        produto => produto.toLowerCase() === nomeProduto.toLowerCase()
    );

    if (existe) {
        alert("Este produto já está cadastrado!");
        return;
    }

    // Adicionar produto à lista
    produtos.push(nomeProduto);

    // Atualizar a tela
    mostrarProdutos();

    // Limpar o campo
    addInput.value = "";

    // Colocar o cursor no campo
    addInput.focus();
}

// Evento do botão adicionar
botaoAdicionar.addEventListener("click", adicionarProduto);

// Permitir adicionar usando a tecla Enter
addInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        adicionarProduto();
    }

});

// Função para pesquisar produtos
searchInput.addEventListener("input", function() {

    // Capturar o texto da pesquisa
    const pesquisa = searchInput.value.toLowerCase().trim();

    // Filtrar os produtos
    const produtosFiltrados = produtos.filter(produto =>
        produto.toLowerCase().includes(pesquisa)
    );

    // Mostrar somente os resultados encontrados
    mostrarProdutos(produtosFiltrados);

});


