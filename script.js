
// Capturar os elementos do HTML
const searchInput = document.getElementById("searchInput");
const addInput = document.getElementById("addInput");
const botaoAdicionar = document.getElementById("botao-adicionar");
const listaCarros = document.getElementById("lista-carros");

// Criar lista inicial de carros
let carros = [
    "Chevrolet Onix",
    "Fiat Argo",
    "Volkswagen Gol",
    "Renault Kwid",
    "Hyundai HB20",
    "Honda Civic",
    "Mini Cooper",
    "Mitsubishi Lancer Evolution",
    "Volkswagen Golf GTI",
    "Nissan GTR R35"
];

// Função para mostrar os carros
function mostrarCarros(lista = carros) {

    // Limpar a lista
    listaCarros.innerHTML = "";

    // Percorrer os carros
    lista.forEach((nomeCarro) => {

        // Criar elemento li
        const li = document.createElement("li");

        // Criar elemento span
        const nome = document.createElement("span");
        nome.textContent = nomeCarro;

        // Criar botão remover
        const botaoRemover = document.createElement("button");
        botaoRemover.textContent = "Remover";
        botaoRemover.classList.add("botao-remover");

        // Evento para remover o carro
        botaoRemover.addEventListener("click", function() {

            carros = carros.filter(carro => carro !== nomeCarro);

            pesquisarCarros();
        });

        // Adicionar elementos ao li
        li.appendChild(nome);
        li.appendChild(botaoRemover);

        // Adicionar li à lista
        listaCarros.appendChild(li);

    });

}

// Função para adicionar carros
function adicionarCarro() {

    // Capturar o nome digitado
    const nomeCarro = addInput.value.trim();

    // Verificar se está vazio
    if (nomeCarro === "") {
        alert("Digite o nome de um carro!");
        return;
    }

    // Verificar se já existe
    const existe = carros.some(carro =>
        carro.toLowerCase() === nomeCarro.toLowerCase()
    );

    if (existe) {
        alert("Este carro já está cadastrado!");
        return;
    }

    // Adicionar carro
    carros.push(nomeCarro);

    // Atualizar lista
    pesquisarCarros();

    // Limpar campo
    addInput.value = "";

    // Focar no campo
    addInput.focus();

}

// Evento do botão adicionar
botaoAdicionar.addEventListener("click", adicionarCarro);

// Adicionar carro pressionando Enter
addInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        adicionarCarro();
    }

});

// Função de pesquisa
function pesquisarCarros() {

    // Capturar texto da pesquisa
    const pesquisa = searchInput.value.toLowerCase().trim();

    // Filtrar carros pelo nome
    const carrosFiltrados = carros.filter(carro =>
        carro.toLowerCase().includes(pesquisa)
    );

    // Mostrar resultados
    mostrarCarros(carrosFiltrados);

}

// Pesquisar automaticamente enquanto digita
searchInput.addEventListener("input", pesquisarCarros);

// Mostrar todos os carros ao abrir a página
mostrarCarros();
