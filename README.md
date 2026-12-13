# 🚗 NSCAR — Compra e Venda de Veículos

Sistema web desenvolvido para facilitar a consulta, divulgação e administração de veículos, permitindo que os usuários visualizem o catálogo e conheçam os detalhes de cada automóvel.

O projeto foi desenvolvido como parte de um trabalho acadêmico do curso de **Análise e Desenvolvimento de Sistemas**.

## 🎯 Objetivo do projeto

Desenvolver uma plataforma web para uma loja de veículos, com catálogo dinâmico, gerenciamento administrativo e integração com banco de dados MySQL.

## ⚙️ Tecnologias utilizadas

### Front-end
- HTML5
- CSS3
- JavaScript
- Bootstrap

### Back-end
- Node.js
- Express
- MySQL
- MySQL2
- Express Session
- Bcrypt
- Multer
- Dotenv

## 🚘 Funcionalidades

### Área pública
- Visualização do catálogo de veículos.
- Pesquisa por marca, modelo e ano.
- Navegação por categorias.
- Visualização dos detalhes dos veículos.
- Exibição de imagens dos automóveis.
- Acesso ao WhatsApp.

### Área administrativa
- Login administrativo.
- Cadastro de veículos.
- Edição de veículos.
- Exclusão de veículos.
- Cadastro e gerenciamento de categorias.
- Upload de imagens diretamente do computador.

## 🗄️ Banco de dados

O sistema utiliza MySQL para armazenar e organizar as informações.

Principais tabelas do projeto:

- `carros`
- `tipo_carros`
- `carros_tipos`
- `usuarios`

O banco de dados utiliza relacionamentos entre veículos e categorias para organizar o catálogo.

## 📁 Estrutura do projeto

```text
NSCAR/
│
├── public/
│   ├── imagens/
│   ├── uploads/
│   ├── adicionar.html
│   ├── adicionar.css
│   ├── adicionar.js
│   ├── detalhes.html
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   ├── login.html
│   ├── login.css
│   └── login.js
│
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

## ▶️ Como executar o projeto

**1. Clone o repositório**

```bash
git clone URL_DO_REPOSITORIO
```

**2. Entre na pasta do projeto**

```bash
cd atividade1-html
```

**3. Instale as dependências**

```bash
npm install
```

**4. Configure o banco de dados**

- Tenha o MySQL instalado.
- Crie o banco de dados `nscar`.
- Configure as credenciais de conexão no arquivo `.env`.
- Execute os scripts SQL necessários para criar as tabelas.

**5. Inicie o servidor**

```bash
node server.js
```

**6. Acesse o sistema**

Abra o navegador e acesse:

```text
http://localhost:3000
```

*A porta de acesso pode variar conforme a configuração do servidor.*

## 🔐 Segurança

- Utilização de autenticação administrativa.
- Proteção de senhas com Bcrypt.
- Gerenciamento de sessões.
- Arquivo `.env` para armazenar configurações sensíveis.

## 🎓 Projeto acadêmico

**Projeto:** NSCAR — Compra e Venda de Veículos

**Curso:** Análise e Desenvolvimento de Sistemas

**Desenvolvimento:** Projeto acadêmico.

---

Desenvolvido com dedicação para aplicar conhecimentos de desenvolvimento web, programação back-end e banco de dados.
