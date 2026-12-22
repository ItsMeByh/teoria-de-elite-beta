const cliente = window.supabase.createClient(
    window.TE_CONFIG.url,
    window.TE_CONFIG.key
);

const areaAluno = document.getElementById("areaAluno");
const carregando = document.getElementById("carregando");
const sair = document.getElementById("sair");

async function verificarAcesso() {
    try {
        const { data, error } = await cliente.auth.getUser();

        if (error || !data.user) {
            window.location.replace("./");
            return;
        }

        if (!data.user.email_confirmed_at) {
            await cliente.auth.signOut();
            window.location.replace("./");
            return;
        }
const { data: aceiteAtual, error: erroAceite } =
    await cliente.rpc("meu_aceite_termos");

if (erroAceite) throw erroAceite;

const telaAceite = document.getElementById("aceiteTermos");

if (aceiteAtual !== true) {

    carregando.hidden = true;
    areaAluno.hidden = true;
    sair.hidden = false;
    telaAceite.hidden = false;

    const maior = document.getElementById("declaracaoMaior");
    const termos = document.getElementById("declaracaoTermos");
    const botao = document.getElementById("concluirAceite");
    const form = document.getElementById("formAceite");
    const mensagem = document.getElementById("mensagemAceite");

    let enviando = false;

    function atualizarBotao() {
        botao.disabled =
            enviando || !maior.checked || !termos.checked;
    }

    maior.onchange = atualizarBotao;
    termos.onchange = atualizarBotao;

    atualizarBotao();

    form.onsubmit = async (evento) => {
        evento.preventDefault();

        if (enviando || !maior.checked || !termos.checked) {
            return;
        }

        enviando = true;
        atualizarBotao();

        mensagem.textContent = "Concluindo seu cadastro...";

        try {
            const { data: registrado, error } =
                await cliente.rpc("registrar_aceite_termos", {
                    p_maior: maior.checked,
                    p_termos: termos.checked
                });

            if (error || registrado !== true) {
                throw new Error("Falha ao registrar aceite");
            }

            window.location.reload();

        } catch (erro) {
            mensagem.textContent =
                "Não foi possível concluir. Tente novamente.";

            enviando = false;
            atualizarBotao();
        }
    };

    return;
}

telaAceite.hidden = true;
        const nome = data.user.user_metadata?.nome;

        if (nome) {
            document.getElementById("saudacao").textContent =
                "Olá, " + nome + "!";
        }

        carregando.hidden = true;
        areaAluno.hidden = false;
        sair.hidden = false;
await consultarBolsa(data.user.id);
        
    } catch (erro) {
        carregando.textContent =
            "Não foi possível verificar seu acesso.";
    }
}

const abaCurso = document.getElementById("abaCurso");
const abaComunidade = document.getElementById("abaComunidade");

function abrirAba(curso) {
    document.getElementById("conteudoCurso").hidden = !curso;
    document.getElementById("conteudoComunidade").hidden = curso;

    abaCurso.setAttribute("aria-pressed", String(curso));
    abaComunidade.setAttribute("aria-pressed", String(!curso));
}

abaCurso.addEventListener("click", () => abrirAba(true));

abaComunidade.addEventListener("click", () => abrirAba(false));

sair.addEventListener("click", async () => {
    sair.disabled = true;

    try {
        const { error } = await cliente.auth.signOut({
            scope: "local"
        });

        if (error) throw error;

        window.location.replace("./");

    } catch (erro) {
        carregando.hidden = false;
        carregando.textContent = "Não foi possível sair. Tente novamente.";
        sair.disabled = false;
    }
});

verificarAcesso();
async function consultarBolsa(userId) {
    const mensagem = document.getElementById("mensagemBolsa");

    try {
        const { data, error } = await cliente
            .from("bolsas_fundadores")
            .select("vaga")
            .eq("user_id", userId)
            .maybeSingle();

        if (error) throw error;

        if (data) {
            mensagem.textContent =
                "Parabéns! Você conquistou uma bolsa integral. Vaga " +
                data.vaga + " de 5.";

            mensagem.style.color = "#D4AF37";
        } else {
            mensagem.textContent =
                "Nenhuma bolsa atribuída à sua conta no momento.";
        }

    } catch (erro) {
        mensagem.textContent =
            "Não foi possível consultar sua bolsa.";
    }
}
