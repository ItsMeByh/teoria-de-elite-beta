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
const { data: autorizado, error: erroAutorizacao } =
    await cliente.rpc("acesso_adulto_autorizado");

if (erroAutorizacao) throw erroAutorizacao;

if (autorizado !== true) {
    document.getElementById("areaAluno").hidden = true;
    document.getElementById("aceiteTermos").hidden = true;

    carregando.hidden = false;
    carregando.textContent =
        "Sua conta ainda não foi autorizada. Aguarde a liberação do acesso.";

    sair.hidden = false;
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
            .select("vaga, percentual_desconto, niveis_cobertos")
            .eq("user_id", userId)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            mensagem.textContent =
                "Nenhuma bolsa atribuída à sua conta no momento.";
            return;
        }

        const vaga = Number(data.vaga);
        const percentual = Number(data.percentual_desconto);
        const niveis = Number(data.niveis_cobertos);

        const integral =
            Number.isInteger(vaga) &&
            vaga >= 1 && vaga <= 5 &&
            percentual === 100 && niveis === 3;

        const parcial =
            Number.isInteger(vaga) &&
            vaga >= 6 && vaga <= 10 &&
            percentual === 50 && niveis === 2;

        if (!integral && !parcial) {
            throw new Error("Registro de bolsa inválido");
        }

        const beneficio = integral
            ? "Acesso gratuito aos três níveis da formação musical."
            : "50% de desconto nos níveis I e II. O nível III não está incluído na bolsa.";

        mensagem.textContent =
            "Parabéns! Bolsa de " + percentual + "%. " +
            beneficio + " Vaga " + vaga + " de 10.";

        mensagem.style.color = "#D4AF37";

        await comemorarBolsa(vaga, percentual, beneficio);

    } catch (erro) {
        mensagem.textContent =
            "Não foi possível consultar sua bolsa.";
    }
}

async function comemorarBolsa(vaga, percentual, beneficio) {
    try {
        const janela = document.getElementById("celebracaoBolsa");
        const confetes = document.getElementById("confetesBolsa");
        const textoVaga = document.getElementById("celebracaoVaga");
        const textoPercentual = document.getElementById("celebracaoPercentual");
        const textoBeneficio = document.getElementById("celebracaoBeneficio");
        const botao = document.getElementById("fecharCelebracao");

        if (
            !janela || !confetes || !textoVaga ||
            !textoPercentual || !textoBeneficio || !botao ||
            typeof janela.showModal !== "function" ||
            janela.open
        ) return;

        const { data, error } = await cliente.rpc(
            "reservar_celebracao_bolsa"
        );

        if (error || data !== vaga) return;

        textoPercentual.textContent = percentual + "%";
        textoBeneficio.textContent = beneficio;

        textoVaga.textContent =
            "Você conquistou a vaga " + vaga + " de 10.";

        confetes.replaceChildren();

        botao.onclick = () => janela.close();

        janela.addEventListener("close", () => {
            confetes.replaceChildren();
        }, { once: true });

        janela.showModal();

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {

            const cores = [
                "#D4AF37",
                "#FFD700",
                "#F5E3A6",
                "#B8860B"
            ];

            for (let i = 0; i < 45; i++) {
                const confete = document.createElement("span");

                confete.className = "confete-dourado";
                confete.style.left = Math.random() * 100 + "%";
                confete.style.background = cores[i % cores.length];
                confete.style.animationDelay = Math.random() * 1.5 + "s";

                confetes.appendChild(confete);
            }
        }

    } catch (erro) {
        console.warn("Não foi possível exibir a comemoração.");
    }
}
