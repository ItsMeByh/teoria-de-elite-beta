const banco = window.supabase.createClient(
    window.TE_CONFIG.url,
    window.TE_CONFIG.key
);

const CADASTROS_ABERTOS = false;
const GOOGLE_PUBLICO = false;

const testeNaUrl = new URLSearchParams(
    window.location.search
).get("testeGoogle") === "1";

let testeGoogle = testeNaUrl;

try {
    if (testeNaUrl) {
        sessionStorage.setItem("te_google_teste", "1");
    }

    testeGoogle = testeNaUrl ||
        sessionStorage.getItem("te_google_teste") === "1";
} catch (erro) {
    testeGoogle = testeNaUrl;
}

const formLogin = document.getElementById("formLogin");
const botaoLogin = formLogin.querySelector("button");

const botaoGoogle = document.getElementById("loginGoogle");
const mensagemGoogle = document.getElementById("mensagemGoogle");

const idadeMaior = document.getElementById("idadeMaior");
const idadeMenor = document.getElementById("idadeMenor");
const mensagemIdade = document.getElementById("mensagemIdade");

let autenticando = false;

function atualizarAcesso() {
    const permitido = idadeMaior.checked && !autenticando;

    botaoLogin.disabled = !permitido;

    document.getElementById("emailLogin").disabled = !permitido;
document.getElementById("senhaLogin").disabled = !permitido;
    
    botaoGoogle.disabled =
        !permitido || !(GOOGLE_PUBLICO || testeGoogle);

    idadeMaior.disabled = autenticando;
    idadeMenor.disabled = autenticando;

    if (idadeMenor.checked) {
        mensagemIdade.textContent =
            "Solicite a participação de um responsável legal para realizar o cadastro.";
    } else {
        mensagemIdade.textContent = "";
    }
}

idadeMaior.addEventListener("change", atualizarAcesso);
idadeMenor.addEventListener("change", atualizarAcesso);

atualizarAcesso();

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

const mensagemLogin = document.createElement("p");
mensagemLogin.setAttribute("role", "status");
mensagemLogin.style.marginTop = "15px";
formLogin.after(mensagemLogin);

formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!idadeMaior.checked || autenticando) return;

    const email = document
        .getElementById("emailLogin").value.trim();

    const senha = document
        .getElementById("senhaLogin").value;

    autenticando = true;
    atualizarAcesso();

    mensagemLogin.textContent = "Entrando...";

    try {
        const { error } = await banco.auth.signInWithPassword({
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
        autenticando = false;
        atualizarAcesso();
    }
});

const formCadastro = document.getElementById("formCadastro");
const botaoCadastro = formCadastro.querySelector("button");
const mensagemCadastro = document.querySelector(".cadastro p");

botaoCadastro.disabled = !CADASTROS_ABERTOS;

formCadastro.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!CADASTROS_ABERTOS || !idadeMaior.checked) return;

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;

    if (nome.length < 2 || nome.length > 100) {
        mensagemCadastro.textContent = "Informe um nome válido.";
        return;
    }

    botaoCadastro.disabled = true;
    mensagemCadastro.textContent = "Criando sua conta...";

    try {
        const { error } = await banco.auth.signUp({
            email: email,
            password: senha,
            options: {
                data: { nome: nome },
                emailRedirectTo: new URL(
                    "./", window.location.href
                ).href
            }
        });

        if (error) throw error;

        mensagemCadastro.textContent =
            "Confira seu e-mail para confirmar o cadastro.";

        mensagemCadastro.style.color = "#75D88A";
        formCadastro.reset();

    } catch (erro) {
        mensagemCadastro.textContent =
            "Não foi possível realizar o cadastro. Tente novamente mais tarde.";

        mensagemCadastro.style.color = "#FF6666";

    } finally {
        botaoCadastro.disabled = !CADASTROS_ABERTOS;
    }
});

botaoGoogle.addEventListener("click", async () => {
    if (
        !idadeMaior.checked ||
        autenticando ||
        !(GOOGLE_PUBLICO || testeGoogle)
    ) return;

    autenticando = true;
    atualizarAcesso();

    mensagemGoogle.textContent = "Conectando ao Google...";

    try {
        const { error } = await banco.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: new URL(
                    "./painel.html",
                    window.location.href
                ).href,
                queryParams: {
                    prompt: "select_account"
                }
            }
        });

        if (error) throw error;

    } catch (erro) {
        mensagemGoogle.textContent =
            "Não foi possível entrar com Google. Tente novamente.";

        autenticando = false;
        atualizarAcesso();
    }
});
window.addEventListener("pageshow", () => {
    autenticando = false;
    mensagemGoogle.textContent = "";
    atualizarAcesso();
    setTimeout(atualizarAcesso, 0);
});
if (GOOGLE_PUBLICO || testeGoogle) {
    document.getElementById("avisoPreLancamento")
        .style.display = "none";

    document.getElementById("login")
        .style.removeProperty("display");

    const atalhoLogin = document.getElementById("atalhoLogin");

    atalhoLogin.textContent = "Entrar";
    atalhoLogin.href = "#login";

    if (window.location.hash === "#login") {
        requestAnimationFrame(() => {
            document.getElementById("login")
                .scrollIntoView();
        });
    }
}
