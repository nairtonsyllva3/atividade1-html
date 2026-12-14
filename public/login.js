
const formulario = document.getElementById("formLogin");
const mensagem = document.getElementById("mensagem");
const botaoEntrar = document.getElementById("btnEntrar");

formulario.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;

    mensagem.textContent = "Verificando acesso...";
    botaoEntrar.disabled = true;

    try {

        const resposta = await fetch("/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || dados.mensagem || "E-mail ou senha incorretos.");
        }

        mensagem.textContent = "Login realizado com sucesso!";
        mensagem.style.color = "green";

        window.location.href = "/adicionar.html";

    } catch (erro) {

        mensagem.textContent = erro.message;
        mensagem.style.color = "red";

    } finally {

        botaoEntrar.disabled = false;

    }

});
