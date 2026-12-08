
// ========================================
// SERVIDOR NSCAR
// Node.js + Express + MySQL
// ========================================

require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();

app.use(express.json());


// ========================================
// CONEXÃO COM MYSQL
// ========================================

const conexao = mysql.createPool({

    host: process.env.DB_HOST || "localhost",

    port: Number(process.env.DB_PORT || 3306),

    user: process.env.DB_USER || "root",

    password: process.env.DB_PASSWORD || "",

    database: process.env.DB_NAME || "nscar",

    waitForConnections: true,

    connectionLimit: 10,

    queueLimit: 0

});


// ========================================
// TESTAR CONEXÃO
// ========================================

app.get("/api/status", async (req, res) => {

    try {

        await conexao.query("SELECT 1");

        res.json({
            conectado: true,
            mensagem: "Conexão com MySQL funcionando!"
        });

    } catch (erro) {

        console.error("Erro de conexão:", erro.message);

        res.status(500).json({
            conectado: false,
            mensagem: "Não foi possível conectar ao MySQL."
        });

    }

});


// ========================================
// CONSULTA DOS VEÍCULOS
// ========================================

const consultaCarros = `

    SELECT

        c.idcarros,
        c.marca,
        c.modelo,
        c.ano,
        c.preco,
        c.quilometragem,
        c.combustivel,

        GROUP_CONCAT(
            DISTINCT t.nome_tipo
            ORDER BY t.nome_tipo
            SEPARATOR ','
        ) AS categorias

    FROM carros AS c

    LEFT JOIN carros_tipos AS ct
        ON ct.idcarros = c.idcarros

    LEFT JOIN tipo_carros AS t
        ON t.idTipo_carros = ct.idtipo_carros

`;


// ========================================
// ROTA: LISTAR TODOS OS VEÍCULOS
// ========================================

app.get("/api/carros", async (req, res) => {

    try {

        const sql = consultaCarros + `

            GROUP BY
                c.idcarros,
                c.marca,
                c.modelo,
                c.ano,
                c.preco,
                c.quilometragem,
                c.combustivel

            ORDER BY c.idcarros

        `;

        const [carros] = await conexao.query(sql);

        res.json(carros);

    } catch (erro) {

        console.error("Erro ao buscar veículos:", erro);

        res.status(500).json({
            erro: "Não foi possível buscar os veículos."
        });

    }

});


// ========================================
// ROTA: BUSCAR UM VEÍCULO PELO ID
// ========================================

app.get("/api/carros/:id", async (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {

        return res.status(400).json({
            erro: "ID de veículo inválido."
        });

    }

    try {

        const sql = consultaCarros + `

            WHERE c.idcarros = ?

            GROUP BY
                c.idcarros,
                c.marca,
                c.modelo,
                c.ano,
                c.preco,
                c.quilometragem,
                c.combustivel

        `;

        const [resultado] = await conexao.execute(sql, [id]);

        if (resultado.length === 0) {

            return res.status(404).json({
                erro: "Veículo não encontrado."
            });

        }

        res.json(resultado[0]);

    } catch (erro) {

        console.error("Erro ao buscar veículo:", erro);

        res.status(500).json({
            erro: "Não foi possível buscar os detalhes."
        });

    }

});


// ========================================
// DISPONIBILIZAR HTML, CSS, JS E IMAGENS
// ========================================

app.use(express.static(path.join(__dirname, "public")));



// ========================================
// INICIAR SERVIDOR
// ========================================

async function iniciarServidor() {

    try {

        // Testar conexão com o banco
        const conexaoTeste = await conexao.getConnection();

        console.log("MySQL conectado com sucesso!");

        conexaoTeste.release();

        // Definir porta
        const porta = Number(process.env.PORT || 3000);

        // Iniciar servidor
        app.listen(porta, () => {

            console.log("--------------------------------");
            console.log("NSCAR iniciado!");
            console.log(`Site: http://localhost:${porta}`);
            console.log(`API: http://localhost:${porta}/api/carros`);
            console.log("--------------------------------");

        });

    } catch (erro) {

        console.error("Não foi possível conectar ao MySQL.");

        console.error("Mensagem:", erro.message);

        console.error("Código:", erro.code);

        console.error("Detalhes completos:", erro);

        process.exit(1);

    }

}


// Executar servidor
iniciarServidor();
