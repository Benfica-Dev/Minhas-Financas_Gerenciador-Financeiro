// resumo.js

export function calcularEExibirResumo(listaEntradas, dadosFixos, listaDiarios) {
    const entradasArr = Array.isArray(listaEntradas) ? listaEntradas : [];
    const fixosObj = dadosFixos || {};
    const diariosArr = Array.isArray(listaDiarios) ? listaDiarios : [];

    // 1. Calcula o total das entradas e descobre a maior fonte de renda
    const totalEntradas = entradasArr.reduce((acc, item) => {
        return acc + (parseFloat(item.valor) || 0);
    }, 0);

    let maiorEntrada = "Nenhuma entrada registrada";
    let valorMaiorEntrada = 0;

    entradasArr.forEach(item => {
        const val = parseFloat(item.valor) || 0;
        if (val > valorMaiorEntrada) {
            valorMaiorEntrada = val;
            maiorEntrada = `${item.descricao} (R$ ${val.toFixed(2)})`;
        }
    });

    // 2. Garante a leitura do total dos gastos fixos
    let totalFixos = 0;
    if (typeof fixosObj.total === 'number' && !Number.isNaN(fixosObj.total)) {
        totalFixos = fixosObj.total;
    } else if (fixosObj.total !== undefined && fixosObj.total !== null && !Number.isNaN(parseFloat(fixosObj.total))) {
        totalFixos = parseFloat(fixosObj.total);
    } else {
        const camposFixos = ['luz', 'agua', 'internet', 'mercado'];
        totalFixos = camposFixos.reduce((acc, campo) => {
            return acc + (parseFloat(fixosObj[campo]) || 0);
        }, 0);
    }

    // 3. Calcula o total dos gastos diários
    const totalDiarios = diariosArr.reduce((acc, gasto) => {
        return acc + (parseFloat(gasto.valor) || 0);
    }, 0);

    // 4. Calcula as sobras com base no total de entradas
    const sobraAposFixos = totalEntradas - totalFixos;
    const saldoFinal = totalEntradas - totalFixos - totalDiarios;

    // 5. Descobre qual categoria teve o MAIOR gasto diário
    const gastosPorCategoria = {};

    diariosArr.forEach(gasto => {
        const cat = gasto.categoria || 'Outros';
        const val = parseFloat(gasto.valor) || 0;

        if (!gastosPorCategoria[cat]) {
            gastosPorCategoria[cat] = 0;
        }
        gastosPorCategoria[cat] += val;
    });

    let maiorCategoria = "Nenhum gasto diário registrado";
    let maiorValor = 0;

    for (const [categoria, valor] of Object.entries(gastosPorCategoria)) {
        if (valor > maiorValor) {
            maiorValor = valor;
            maiorCategoria = `${categoria} (R$ ${valor.toFixed(2)})`;
        }
    }

    // 6. Atualiza os elementos na tela (HTML)
    const elResumoEntradas = document.getElementById('resumo-total-entradas');
    const elMaiorEntrada = document.getElementById('maior-entrada');
    const elTotalFixos = document.getElementById('total-fixos');
    const elSobraFixos = document.getElementById('sobra-apos-fixos');
    const elTotalDiarios = document.getElementById('total-diarios');
    const elSaldoFinal = document.getElementById('saldo-final');
    const elMaiorCategoria = document.getElementById('maior-categoria');

    if (elResumoEntradas) elResumoEntradas.textContent = `R$ ${totalEntradas.toFixed(2)}`;
    if (elMaiorEntrada) elMaiorEntrada.textContent = maiorEntrada;
    if (elTotalFixos) elTotalFixos.textContent = `R$ ${totalFixos.toFixed(2)}`;
    if (elSobraFixos) elSobraFixos.textContent = `R$ ${sobraAposFixos.toFixed(2)}`;
    if (elTotalDiarios) elTotalDiarios.textContent = `R$ ${totalDiarios.toFixed(2)}`;
    if (elSaldoFinal) elSaldoFinal.textContent = `R$ ${saldoFinal.toFixed(2)}`;
    if (elMaiorCategoria) elMaiorCategoria.textContent = maiorCategoria;

    // 7. Desenha o gráfico
    desenharGrafico(totalFixos, totalDiarios, saldoFinal > 0 ? saldoFinal : 0);
}

// Gráfico dinâmico (suporta Rosca, Pizza, Colunas e Linha)
function desenharGrafico(totalFixos, totalDiarios, saldoFinal) {
    const canvas = document.getElementById('grafico-resumo');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (window.meuGrafico) {
        window.meuGrafico.destroy();
    }

    const selectTipoGrafico = document.getElementById('tipo-grafico');
    const tipoGraficoDesejado = selectTipoGrafico ? selectTipoGrafico.value : 'doughnut';

    window.meuGrafico = new Chart(ctx, {
        type: tipoGraficoDesejado,
        data: {
            labels: ['Gastos Fixos', 'Gastos Diários', 'Saldo Restante'],
            datasets: [{
                label: 'Valores em R$',
                data: [totalFixos, totalDiarios, saldoFinal],
                backgroundColor: ['#ff6384', '#ffce56', '#36a2eb'],
                borderColor: '#36a2eb',
                tension: 0.1,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                }
            }
        }
    });
}
