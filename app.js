const banco = window.supabase.createClient(
    window.TE_CONFIG.url,
    window.TE_CONFIG.key
);

async function testarConexao() {
    try {
        const resposta = await fetch(
            window.TE_CONFIG.url + "/auth/v1/settings",
            {
                headers: {
                    apikey: window.TE_CONFIG.key
                }
            }
        );

        if (!resposta.ok) {
            throw new Error("Falha na conexão");
        }

        console.log("Supabase conectado com sucesso!");
    } catch (erro) {
        console.error("Erro de conexão:", erro.message);
    }
}

testarConexao();
const formLogin = document.getElementById("formLogin");
const botaoLogin = formLogin.querySelector("button");

const mensagemLogin = document.createElement("p");
mensagemLogin.setAttribute("role", "status");
mensagemLogin.style.marginTop = "15px";
formLogin.after(mensagemLogin);

botaoLogin.disabled = false;

formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const email = document
        .getElementById("emailLogin").value.trim();

    const senha = document
        .getElementById("senhaLogin").value;

    botaoLogin.disabled = true;
    mensagemLogin.textContent = "Entrando...";

    try {
        const { data, error } = await banco.auth.signInWithPassword({
            email: email,
            password: senha
        });

        if (error) {
            mensagemLogin.textContent =
                "Não foi possível entrar. Confira seus dados.";
            mensagemLogin.style.color = "#FF6666";
            return;
        }

        mensagemLogin.textContent =
            "Login realizado com sucesso!";

        mensagemLogin.style.color = "#75D88A";

        formLogin.reset();

        window.location.replace("painel.html");
    } catch (erro) {
        mensagemLogin.textContent =
            "Erro de conexão. Tente novamente.";
    } finally {
        botaoLogin.disabled = false;
    }
});
