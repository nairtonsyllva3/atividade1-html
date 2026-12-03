
// Capturar os elementos do HTML

const searchInput = document.getElementById('searchInput');
const addInput = document.getElementById('addInput');

const formAdicionar = document.getElementById('form-adicionar');

const listaCarros = document.getElementById('lista-carros');

const contadorCarros = document.getElementById('contador-carros');

const mensagemVazia = document.getElementById('mensagem-vazia');


// Imagem padrão para carros sem fotografia

const imagemPadrao =
'https://placehold.co/900x550/f1f1f1/555?text=NSCAR';


// Lista inicial de carros

const catalogoInicial = [

    {
        nome: 'Chevrolet Onix',
        imagem: 'https://commons.wikimedia.org/wiki/Special:FilePath/Chevrolet_Onix.JPG?width=900'
    },

    {
        nome: 'Fiat Argo',
        imagem: 'https://commons.wikimedia.org/wiki/Special:FilePath/Fiat_Argo.jpg?width=900'
    },

    {
        nome: 'Volkswagen Gol',
        imagem:'imagens/carros/gol-webp.jpg'},

    {
        nome: 'Renault Kwid',
        imagem: 'https://commons.wikimedia.org/wiki/Special:FilePath/Renault_Kwid.jpg?width=900'
    },

    {
        nome: 'Hyundai HB20',
        imagem: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hyundai_HB20_Unique_2019.jpg?width=900'
    },

    {
        nome: 'Honda Civic',
        imagem: 'imagens/carros/honda-civic.jpg'
    },

    {
        nome: 'Mini Cooper',
        imagem: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mini_Cooper.jpg?width=900'
    },

    {
        nome: 'Mitsubishi Lancer Evolution',
        imagem: 'imagens/carros/lancer-evo.jpg'
    },

    {
        nome: 'Volkswagen Golf GTI',
        imagem: 'imagens/carros/golf-gti.jpg'
    },

    {
        nome: 'Nissan GTR R35',
        imagem: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nissan_GT-R.JPG?width=900'
    }

];


// Criar lista de carros com identificadores únicos

let carros = catalogoInicial.map((carro, indice) => {

    return {
        ...carro,
        id: `carro-${indice + 1}`
    };

});


// Função para criar os cartões

function criarCartao(carro) {

    const cartao = document.createElement('article');

    cartao.className = 'card';


    // Criar imagem

    const imagem = document.createElement('img');

    imagem.src = carro.imagem || imagemPadrao;

    imagem.alt = `Foto do ${carro.nome}`;

    imagem.loading = 'lazy';

    imagem.onerror = () => {

        imagem.src = imagemPadrao;

    };


    // Criar conteúdo

    const conteudo = document.createElement('div');

    conteudo.className = 'card-conteudo';


    // Nome do veículo

    const titulo = document.createElement('h3');

    titulo.textContent = carro.nome;


    // Área dos botões

    const acoes = document.createElement('div');

    acoes.className = 'card-acoes';


    const legenda = document.createElement('small');

    legenda.textContent = 'Disponível para consulta';


    // Botão remover

    const botaoRemover = document.createElement('button');

    botaoRemover.type = 'button';

    botaoRemover.className = 'botao-remover';

    botaoRemover.textContent = 'Remover';


    botaoRemover.addEventListener('click', () => {

        carros = carros.filter(item => item.id !== carro.id);

        pesquisarCarros();

    });


    // Adicionar elementos ao cartão

    acoes.append(legenda, botaoRemover);

    conteudo.append(titulo, acoes);

    cartao.append(imagem, conteudo);


    return cartao;

}


// Função para mostrar os carros

function mostrarCarros(lista = carros) {

    listaCarros.replaceChildren();


    lista.forEach(carro => {

        listaCarros.appendChild(criarCartao(carro));

    });


    // Atualizar contador

    contadorCarros.textContent =
        `${lista.length} ${lista.length === 1 ? 'veículo' : 'veículos'}`;


    // Mostrar mensagem quando não encontrar carros

    mensagemVazia.hidden = lista.length !== 0;

}


// Função de pesquisa

function pesquisarCarros() {

    const termo = searchInput.value
        .trim()
        .toLocaleLowerCase('pt-BR');


    const filtrados = carros.filter(carro =>

        carro.nome
            .toLocaleLowerCase('pt-BR')
            .includes(termo)

    );


    mostrarCarros(filtrados);

}


// Função para adicionar carros

function adicionarCarro(event) {

    event.preventDefault();


    const nomeCarro = addInput.value.trim();


    // Verificar campo vazio

    if (!nomeCarro) {

        alert('Digite o nome de um carro!');

        addInput.focus();

        return;

    }


    // Verificar se já existe

    const jaExiste = carros.some(carro =>

        carro.nome.toLocaleLowerCase('pt-BR') ===
        nomeCarro.toLocaleLowerCase('pt-BR')

    );


    if (jaExiste) {

        alert('Este carro já está cadastrado!');

        addInput.focus();

        return;

    }


    // Adicionar novo veículo

    carros.push({

        id: crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()),

        nome: nomeCarro,

        imagem: imagemPadrao

    });


    // Limpar campo

    addInput.value = '';


    // Atualizar lista

    pesquisarCarros();


    // Focar novamente no campo

    addInput.focus();

}


// Evento do formulário

formAdicionar.addEventListener(
    'submit',
    adicionarCarro
);


// Pesquisar automaticamente enquanto digita

searchInput.addEventListener(
    'input',
    pesquisarCarros
);


// Mostrar todos os carros ao abrir o site

mostrarCarros();
