// entradas.js
import { supabase } from './supabase.js';

// Carrega as entradas do usuário logado, renderiza a lista e retorna o total
export async function carregarEntradas(userId) {
    let uid = userId;
    if (!uid) {
        const { data: { user } } = await supabase.auth.getUser();
        uid = user?.id;
    }
    if (!uid) return { lista: [], total: 0 };

    const { data, error } = await supabase
        .from('entradas')
        .select('*')
        .eq('user_id', uid)
        .order('id', { ascending: false });

    if (error) {
        console.error("Erro ao carregar entradas:", error.message);
        return { lista: [], total: 0 };
    }

    const lista = data || [];
    const total = lista.reduce((acc, item) => acc + (parseFloat(item.valor) || 0), 0);

    renderizarEntradas(lista, total);
    return { lista, total };
}

// Monta os cards/itens na tela da aba Entradas
function renderizarEntradas(lista, total) {
    const container = document.getElementById('lista-entradas');
    const elTotal = document.getElementById('total-entradas');

    if (elTotal) {
        elTotal.textContent = `R$ ${total.toFixed(2)}`;
    }

    if (!container) return;

    container.innerHTML = '';

    if (lista.length === 0) {
        container.innerHTML = '<p>Nenhuma entrada cadastrada ainda.</p>';
        return;
    }

    lista.forEach((entrada) => {
        const valorNum = parseFloat(entrada.valor) || 0;
        const item = document.createElement('div');
        item.classList.add('item-entrada');
        item.innerHTML = `
            <div>
                <strong>${entrada.descricao}</strong>
                <span> — R$ ${valorNum.toFixed(2)}</span>
                ${entrada.data ? `<small> (${entrada.data})</small>` : ''}
            </div>
            <button type="button" class="btn-deletar-entrada" data-id="${entrada.id}">Excluir</button>
        `;
        container.appendChild(item);
    });

    conectarEventosEntradas();
}

// Adiciona uma nova entrada no Supabase
export async function adicionarEntrada(event) {
    if (event) event.preventDefault();

    const inputDesc = document.getElementById('entrada-descricao');
    const inputValor = document.getElementById('entrada-valor');

    const descricao = inputDesc ? inputDesc.value.trim() : '';
    const valor = inputValor ? (parseFloat(inputValor.value) || 0) : 0;

    if (!descricao) {
        alert('Digite uma descrição para a entrada (ex: Salário, Freelance, Pix).');
        return;
    }

    if (valor <= 0) {
        alert('Digite um valor maior que zero!');
        return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        alert('Você precisa estar logado para registrar uma entrada.');
        return;
    }

    const { error } = await supabase
        .from('entradas')
        .insert([{
            user_id: user.id,
            descricao,
            valor,
            data: new Date().toLocaleDateString('pt-BR')
        }]);

    if (error) {
        alert('Erro ao salvar entrada: ' + error.message);
        return;
    }

    const form = document.getElementById('form-entrada');
    if (form) form.reset();

    await carregarEntradas(user.id);
}

// Conecta os botões de excluir entrada
function conectarEventosEntradas() {
    document.querySelectorAll('.btn-deletar-entrada').forEach((botao) => {
        botao.addEventListener('click', async (e) => {
            const id = e.target.getAttribute('data-id');
            if (!id) return;

            if (!confirm('Deseja realmente excluir esta entrada?')) return;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase
                .from('entradas')
                .delete()
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) {
                alert('Erro ao excluir entrada: ' + error.message);
                return;
            }

            await carregarEntradas(user.id);
        });
    });
}
