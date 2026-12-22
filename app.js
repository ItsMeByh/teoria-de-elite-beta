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
