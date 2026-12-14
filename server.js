// ========================================
// SERVIDOR NSCAR
// Node.js + Express + MySQL
// ========================================

require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const session = require("express-session");
const bcrypt = require("bcrypt");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========================================
// CONFIGURAR UPLOAD DE IMAGENS
// ========================================

const pastaUploads = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(pastaUploads)) {
    fs.mkdirSync(pastaUploads, { recursive: true });
}

const armazenamento = multer.diskStorage({
    destination: (req, arquivo, callback) => {
        callback(null, pastaUploads);
    },

    filename: (req, arquivo, callback) => {
        const extensao = path.extname(arquivo.originalname).toLowerCase();

        const nome = Date.now() + "-" +
            Math.round(Math.random() * 1000000000) + extensao;

        callback(null, nome);
    }
});

const upload = multer({
    storage: armazenamento,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, arquivo, callback) => {
        const extensoes = [".jpg", ".jpeg", ".png", ".webp"];
        const extensao = path.extname(arquivo.originalname).toLowerCase();

        if (
            extensoes.includes(extensao) &&
            ["image/jpeg", "image/png", "image/webp"].includes(arquivo.mimetype)
        ) {
            callback(null, true);
        } else {
            callback(new Error("Envie uma imagem JPG, PNG ou WEBP."));
        }
    }
});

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
    queueLimit: 0,

    allowPublicKeyRetrieval: true
});

// ========================================
// SESSÃO DO ADMINISTRADOR
// ========================================

app.use(session({
    name: "nscar.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 2 * 60 * 60 * 1000
    }
}));

// ========================================
// VERIFICAR ADMINISTRADOR
// ========================================

function exigirAdmin(req, res, next) {
    if (!req.session.admin) {
        return res.status(401).json({
            erro: "Acesso permitido somente ao administrador."
        });
    }

    next();
}

// ========================================
// PROTEGER PÁGINAS ADMINISTRATIVAS
// ========================================

app.get("/admin.html", (req, res) => {
    if (!req.session.admin) {
        return res.redirect("/login.html");
    }

    res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("/adicionar.html", (req, res) => {
    if (!req.session.admin) {
        return res.redirect("/login.html");
    }

    res.sendFile(path.join(__dirname, "public", "adicionar.html"));
});

// ========================================
// LOGIN DO ADMINISTRADOR
// ========================================

app.post("/api/admin/login", async (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({
            erro: "Informe o e-mail e a senha."
        });
    }

    try {
        const [usuarios] = await conexao.execute(
            "SELECT * FROM usuarios WHERE email = ? LIMIT 1",
            [email]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const usuario = usuarios[0];
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        req.session.regenerate((erro) => {
            if (erro) {
                console.error(erro);

                return res.status(500).json({
                    erro: "Não foi possível iniciar a sessão."
                });
            }

            req.session.admin = {
                idusuario: usuario.idusuario,
                nome: usuario.nome,
                email: usuario.email
            };

            req.session.save((erroSalvar) => {
                if (erroSalvar) {
                    console.error(erroSalvar);

                    return res.status(500).json({
                        erro: "Erro ao salvar a sessão."
                    });
                }

                res.json({
                    sucesso: true,
                    mensagem: "Login realizado com sucesso!"
                });
            });
        });

    } catch (erro) {
        console.error("Erro no login:", erro);

        res.status(500).json({
            erro: "Erro ao realizar login."
        });
    }
});

// ========================================
// VERIFICAR ADMINISTRADOR CONECTADO
// ========================================

app.get("/api/admin/me", (req, res) => {
    res.json({
        admin: !!req.session.admin,
        usuario: req.session.admin || null
    });
});

// ========================================
// SAIR DA CONTA
// ========================================

app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            return res.status(500).json({
                erro: "Não foi possível encerrar a sessão."
            });
        }

        res.clearCookie("nscar.sid");

        res.json({
            sucesso: true,
            mensagem: "Logout realizado."
        });
    });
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
        console.error("Erro de conexão:", erro);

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
        c.cambio,
        c.imagem,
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
// LISTAR TODOS OS VEÍCULOS
// ========================================

app.get("/api/carros", async (req, res) => {
    try {
        const sql = consultaCarros + `
            GROUP BY
                c.idcarros, c.marca, c.modelo, c.ano,
                c.preco, c.quilometragem, c.combustivel,
                c.cambio, c.imagem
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
// BUSCAR VEÍCULO PELO ID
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
                c.idcarros, c.marca, c.modelo, c.ano,
                c.preco, c.quilometragem, c.combustivel,
                c.cambio, c.imagem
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
// LISTAR CATEGORIAS PÚBLICAS
// ========================================

app.get("/api/categorias", async (req, res) => {
    try {
        const [categorias] = await conexao.query(`
            SELECT idTipo_carros, nome_tipo
            FROM tipo_carros
            ORDER BY nome_tipo
        `);

        res.json(categorias);

    } catch (erro) {
        console.error("Erro ao listar categorias públicas:", erro);

        res.status(500).json({
            erro: "Não foi possível carregar as categorias."
        });
    }
});
// ========================================
// LISTAR CATEGORIAS - ADMIN
// ========================================

app.get("/api/admin/categorias", exigirAdmin, async (req, res) => {
    try {
        const [categorias] = await conexao.query(`
            SELECT idTipo_carros, nome_tipo, descricao
            FROM tipo_carros
            ORDER BY nome_tipo
        `);

        res.json(categorias);

    } catch (erro) {
        console.error("Erro ao listar categorias:", erro);

        res.status(500).json({
            erro: "Não foi possível carregar as categorias."
        });
    }
});

// ========================================
// CADASTRAR CATEGORIA
// ========================================

app.post("/api/admin/categorias", exigirAdmin, async (req, res) => {
    const { nome_tipo, descricao } = req.body;

    if (!nome_tipo || !nome_tipo.trim()) {
        return res.status(400).json({
            erro: "Informe o nome da categoria."
        });
    }

    try {
        const [resultado] = await conexao.execute(
            `INSERT INTO tipo_carros (nome_tipo, descricao)
             VALUES (?, ?)`,
            [nome_tipo.trim(), descricao || null]
        );

        res.status(201).json({
            sucesso: true,
            mensagem: "Categoria cadastrada com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro ao cadastrar categoria:", erro);

        res.status(500).json({
            erro: "Não foi possível cadastrar a categoria."
        });
    }
});

// ========================================
// EDITAR CATEGORIA
// ========================================

app.put("/api/admin/categorias/:id", exigirAdmin, async (req, res) => {
    const id = Number(req.params.id);
    const { nome_tipo, descricao } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            erro: "ID da categoria inválido."
        });
    }

    if (!nome_tipo || !nome_tipo.trim()) {
        return res.status(400).json({
            erro: "Informe o nome da categoria."
        });
    }

    try {
        const [resultado] = await conexao.execute(
            `UPDATE tipo_carros
             SET nome_tipo = ?, descricao = ?
             WHERE idTipo_carros = ?`,
            [nome_tipo.trim(), descricao ? descricao.trim() : null, id]
        );

        if (resultado.affectedRows === 0) {
            const [categorias] = await conexao.execute(
                "SELECT idTipo_carros FROM tipo_carros WHERE idTipo_carros = ?",
                [id]
            );

            if (categorias.length === 0) {
                return res.status(404).json({
                    erro: "Categoria não encontrada."
                });
            }
        }

        res.json({
            sucesso: true,
            mensagem: "Categoria atualizada com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao editar categoria:", erro);

        res.status(500).json({
            erro: "Não foi possível editar a categoria."
        });
    }
});

// ========================================
// EXCLUIR CATEGORIA
// ========================================

app.delete("/api/admin/categorias/:id", exigirAdmin, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            erro: "ID da categoria inválido."
        });
    }

    try {
        const [categorias] = await conexao.execute(
            "SELECT idTipo_carros FROM tipo_carros WHERE idTipo_carros = ?",
            [id]
        );

        if (categorias.length === 0) {
            return res.status(404).json({
                erro: "Categoria não encontrada."
            });
        }

        // Impede excluir uma categoria que ainda esteja vinculada a veículos.
        const [vinculos] = await conexao.execute(
            `SELECT COUNT(*) AS total
             FROM carros_tipos
             WHERE idtipo_carros = ?`,
            [id]
        );

        if (Number(vinculos[0].total) > 0) {
            return res.status(409).json({
                erro: "Esta categoria está vinculada a veículos. Altere os vínculos dos veículos antes de excluí-la."
            });
        }

        await conexao.execute(
            "DELETE FROM tipo_carros WHERE idTipo_carros = ?",
            [id]
        );

        res.json({
            sucesso: true,
            mensagem: "Categoria excluída com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir categoria:", erro);

        res.status(500).json({
            erro: "Não foi possível excluir a categoria."
        });
    }
});

// ========================================
// VALIDAR CATEGORIAS
// ========================================

async function validarCategorias(ids, conexaoAtual) {
    const idsUnicos = [...new Set((ids || []).map(Number))];

    if (idsUnicos.some(id => !Number.isInteger(id) || id <= 0)) {
        throw new Error("A lista de categorias é inválida.");
    }

    if (idsUnicos.length > 0) {
        const [encontradas] = await conexaoAtual.query(
            `SELECT idTipo_carros
             FROM tipo_carros
             WHERE idTipo_carros IN (?)`,
            [idsUnicos]
        );

        if (encontradas.length !== idsUnicos.length) {
            throw new Error("Uma ou mais categorias não existem.");
        }
    }

    return idsUnicos;
}

// ========================================
// CADASTRAR VEÍCULO COM UPLOAD
// ========================================

app.post(
    "/api/admin/carros",
    exigirAdmin,
    upload.single("imagem"),
    async (req, res) => {

        const {
            marca,
            modelo,
            ano,
            preco,
            quilometragem,
            combustivel,
            cambio
        } = req.body;

        if (
            !marca || !marca.trim() ||
            !modelo || !modelo.trim() ||
            !Number.isInteger(Number(ano)) || Number(ano) <= 0 ||
            !Number.isFinite(Number(preco)) || Number(preco) < 0 ||
            !Number.isInteger(Number(quilometragem)) ||
            Number(quilometragem) < 0 ||
            !combustivel || !combustivel.trim() ||
            !cambio || !cambio.trim()
        ) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                erro: "Preencha corretamente todos os campos obrigatórios."
            });
        }

        let transacao;

        try {
            transacao = await conexao.getConnection();
            await transacao.beginTransaction();

            const idsCategorias = await validarCategorias(
                req.body.categorias
                    ? JSON.parse(req.body.categorias)
                    : [],
                transacao
            );

            const imagem = req.file
                ? "/uploads/" + req.file.filename
                : null;

            const [resultado] = await transacao.execute(
                `INSERT INTO carros (
                    marca, modelo, ano, preco,
                    quilometragem, combustivel, cambio, imagem
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    marca.trim(),
                    modelo.trim(),
                    Number(ano),
                    Number(preco),
                    Number(quilometragem),
                    combustivel.trim(),
                    cambio.trim(),
                    imagem
                ]
            );

            for (const idCategoria of idsCategorias) {
                await transacao.execute(
                    `INSERT INTO carros_tipos
                     (idcarros, idtipo_carros)
                     VALUES (?, ?)`,
                    [resultado.insertId, idCategoria]
                );
            }

            await transacao.commit();

            res.status(201).json({
                sucesso: true,
                mensagem: "Veículo cadastrado com sucesso!",
                id: resultado.insertId,
                imagem
            });

        } catch (erro) {
            if (transacao) await transacao.rollback();

            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            console.error("Erro ao cadastrar veículo:", erro);

            res.status(500).json({
                erro: erro.message || "Não foi possível cadastrar o veículo."
            });

        } finally {
            if (transacao) transacao.release();
        }
    }
);

// ========================================
// LISTAR VEÍCULOS NO PAINEL
// ========================================

app.get("/api/admin/carros", exigirAdmin, async (req, res) => {
    try {
        const sql = consultaCarros + `
            GROUP BY
                c.idcarros, c.marca, c.modelo, c.ano,
                c.preco, c.quilometragem, c.combustivel,
                c.cambio, c.imagem
            ORDER BY c.idcarros DESC
        `;

        const [carros] = await conexao.query(sql);

        res.json(carros);

    } catch (erro) {
        console.error("Erro ao listar veículos do painel:", erro);

        res.status(500).json({
            erro: "Não foi possível carregar os veículos."
        });
    }
});
// ========================================
// EDITAR VEÍCULO COM UPLOAD OPCIONAL
// ========================================

app.put(
    "/api/admin/carros/:id",
    exigirAdmin,
    upload.single("imagem"),
    async (req, res) => {

        const id = Number(req.params.id);

        const {
            marca,
            modelo,
            ano,
            preco,
            quilometragem,
            combustivel,
            cambio
        } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                erro: "ID de veículo inválido."
            });
        }

        if (
            !marca || !marca.trim() ||
            !modelo || !modelo.trim() ||
            !Number.isInteger(Number(ano)) || Number(ano) <= 0 ||
            !Number.isFinite(Number(preco)) || Number(preco) < 0 ||
            !Number.isInteger(Number(quilometragem)) ||
            Number(quilometragem) < 0 ||
            !combustivel || !combustivel.trim() ||
            !cambio || !cambio.trim()
        ) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                erro: "Preencha corretamente todos os campos obrigatórios."
            });
        }

        let transacao;

        try {
            transacao = await conexao.getConnection();
            await transacao.beginTransaction();

            const [veiculos] = await transacao.execute(
                "SELECT imagem FROM carros WHERE idcarros = ?",
                [id]
            );

            if (veiculos.length === 0) {
                await transacao.rollback();

                if (req.file) fs.unlinkSync(req.file.path);

                return res.status(404).json({
                    erro: "Veículo não encontrado."
                });
            }

            const idsCategorias = await validarCategorias(
                req.body.categorias
                    ? JSON.parse(req.body.categorias)
                    : [],
                transacao
            );

            const imagemAntiga = veiculos[0].imagem;

            const imagemNova = req.file
                ? "/uploads/" + req.file.filename
                : imagemAntiga;

            await transacao.execute(
                `UPDATE carros
                 SET marca = ?, modelo = ?, ano = ?, preco = ?,
                     quilometragem = ?, combustivel = ?, cambio = ?, imagem = ?
                 WHERE idcarros = ?`,
                [
                    marca.trim(),
                    modelo.trim(),
                    Number(ano),
                    Number(preco),
                    Number(quilometragem),
                    combustivel.trim(),
                    cambio.trim(),
                    imagemNova,
                    id
                ]
            );

            await transacao.execute(
                "DELETE FROM carros_tipos WHERE idcarros = ?",
                [id]
            );

            for (const idCategoria of idsCategorias) {
                await transacao.execute(
                    `INSERT INTO carros_tipos
                     (idcarros, idtipo_carros)
                     VALUES (?, ?)`,
                    [id, idCategoria]
                );
            }

            await transacao.commit();

            // Remover imagem antiga somente depois de salvar a nova
            if (
                req.file &&
                imagemAntiga &&
                imagemAntiga.startsWith("/uploads/")
            ) {
                const caminhoAntigo = path.join(
                    pastaUploads,
                    path.basename(imagemAntiga)
                );

                if (fs.existsSync(caminhoAntigo)) {
                    fs.unlinkSync(caminhoAntigo);
                }
            }

            res.json({
                sucesso: true,
                mensagem: "Veículo atualizado com sucesso!",
                imagem: imagemNova
            });

        } catch (erro) {
            if (transacao) await transacao.rollback();

            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            console.error("Erro ao editar veículo:", erro);

            res.status(500).json({
                erro: erro.message || "Não foi possível atualizar o veículo."
            });

        } finally {
            if (transacao) transacao.release();
        }
    }
);

// ========================================
// EXCLUIR VEÍCULO
// ========================================

app.delete("/api/admin/carros/:id", exigirAdmin, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            erro: "ID de veículo inválido."
        });
    }

    let transacao;

    try {
        transacao = await conexao.getConnection();
        await transacao.beginTransaction();

        const [veiculos] = await transacao.execute(
            "SELECT idcarros FROM carros WHERE idcarros = ?",
            [id]
        );

        if (veiculos.length === 0) {
            await transacao.rollback();

            return res.status(404).json({
                erro: "Veículo não encontrado."
            });
        }

        await transacao.execute(
            "DELETE FROM carros_tipos WHERE idcarros = ?",
            [id]
        );

        await transacao.execute(
            "DELETE FROM carros WHERE idcarros = ?",
            [id]
        );

        await transacao.commit();

        res.json({
            sucesso: true,
            mensagem: "Veículo excluído com sucesso!"
        });

    } catch (erro) {
        if (transacao) await transacao.rollback();

        console.error("Erro ao excluir veículo:", erro);

        res.status(500).json({
            erro: "Não foi possível excluir o veículo."
        });

    } finally {
        if (transacao) transacao.release();
    }
});

// ========================================
// TRATAR ERROS DO UPLOAD
// ========================================

app.use((erro, req, res, next) => {
    if (erro instanceof multer.MulterError) {
        const mensagem = erro.code === "LIMIT_FILE_SIZE"
            ? "A imagem deve ter no máximo 5 MB."
            : "Erro ao enviar a imagem.";

        return res.status(400).json({ erro: mensagem });
    }

    if (erro) {
        return res.status(400).json({
            erro: erro.message || "Erro na solicitação."
        });
    }

    next();
});

// ========================================
// ARQUIVOS PÚBLICOS
// ========================================

app.use(express.static(path.join(__dirname, "public")));

// ========================================
// INICIAR SERVIDOR
// ========================================

async function iniciarServidor() {
    try {
        if (!process.env.SESSION_SECRET) {
            throw new Error("Configure SESSION_SECRET no arquivo .env");
        }

        const conexaoTeste = await conexao.getConnection();

        console.log("MySQL conectado com sucesso!");

        conexaoTeste.release();

        const porta = Number(process.env.PORT || 3000);

        app.listen(porta, () => {
            console.log("--------------------------------");
            console.log("NSCAR iniciado!");
            console.log(`Site: http://localhost:${porta}`);
            console.log(`API: http://localhost:${porta}/api/carros`);
            console.log(`Adicionar: http://localhost:${porta}/adicionar.html`);
            console.log("--------------------------------");
        });

    } catch (erro) {
        console.error("Não foi possível iniciar o servidor.");
        console.error("Mensagem:", erro.message);

        process.exit(1);
    }
}

iniciarServidor();