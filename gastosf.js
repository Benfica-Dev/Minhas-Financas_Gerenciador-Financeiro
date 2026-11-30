// gastosf.js
import { supabase } from './supabase.js';

// Função responsável por salvar ou atualizar os gastos fixos no Supabase
export async function salvarGastosFixos(event, salvarCallback) {
    if (event) event.preventDefault(); // Impede a página de recarregar

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        alert('Você precisa estar logado para salvar os gastos fixos!');
        return;
    }

    // Captura os elementos de forma segura
    const elLuz = document.getElementById('gasto-luz');
    const elAgua = document.getElementById('gasto-agua');
    const elInternet = document.getElementById('gasto-internet');
    const elMercado = document.getElementById('gasto-mercado');

    // Pega os valores digitados nos inputs
    const luz = elLuz ? (parseFloat(elLuz.value) || 0) : 0;
    const agua = elAgua ? (parseFloat(elAgua.value) || 0) : 0;
    const internet = elInternet ? (parseFloat(elInternet.value) || 0) : 0;
    const mercado = elMercado ? (parseFloat(elMercado.value) || 0) : 0;
    const total = luz + agua + internet + mercado;

    const dadosFixos = {
        luz,
        agua,
        internet,
        mercado,
        total
    };

    // Verifica se este usuário já possui um registro de gastos fixos
    const { data: existente, error: erroBusca } = await supabase
        .from('gastos_fixos')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

    if (erroBusca) {
        console.error('Erro ao consultar gastos fixos:', erroBusca.message);
        alert('Erro ao verificar gastos fixos na nuvem.');
        return;
    }

    let erroSalvar = null;

    if (existente) {
        const { error } = await supabase
            .from('gastos_fixos')
            .update(dadosFixos)
            .eq('user_id', user.id);
        erroSalvar = error;
    } else {
        const { error } = await supabase
            .from('gastos_fixos')
            .insert([{ ...dadosFixos, user_id: user.id }]);
        erroSalvar = error;
    }

    if (erroSalvar) {
        console.error('Erro ao salvar no Supabase:', erroSalvar.message);
        alert('Erro ao salvar os gastos fixos na nuvem.');
        return;
    }

    if (salvarCallback) {
        salvarCallback('gastosFixos', { ...dadosFixos, user_id: user.id });
    }

    alert('Gastos fixos salvos na nuvem com sucesso!');
}

// Função para carregar os gastos salvos do usuário quando abrir a página
export async function carregarGastosFixos() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('gastos_fixos')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

    if (error || !data) return null;

    // Se os inputs existirem na tela atual, já preenche eles automaticamente
    const elLuz = document.getElementById('gasto-luz');
    const elAgua = document.getElementById('gasto-agua');
    const elInternet = document.getElementById('gasto-internet');
    const elMercado = document.getElementById('gasto-mercado');

    if (elLuz) elLuz.value = data.luz || "";
    if (elAgua) elAgua.value = data.agua || "";
    if (elInternet) elInternet.value = data.internet || "";
    if (elMercado) elMercado.value = data.mercado || "";

    return data;
}
