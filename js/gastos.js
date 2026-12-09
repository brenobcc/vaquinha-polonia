/* Orçamento previsto (tabela + gráfico) e prestação de contas dos gastos pagos com doações. */
import { escaparHtml, formatarData, formatarMoeda, parseData, parseValor } from './utils.js';

const CORES = ['#003399', '#009c3b', '#ffcc00', '#dc143c', '#002776', '#5bb974', '#f2a900', '#8a94a6', '#a10f2c', '#6c8ed6'];

function lerGastos(linhas) {
  return linhas.map((l) => ({
    categoria: l.categoria || 'Outros',
    descricao: l.descricao || '—',
    previsto: parseValor(l.previsto),
    pago: parseValor(l.pago),
    data: parseData(l.data_pagamento)
  }));
}

/** Agrupa por categoria mantendo a ordem em que aparecem na planilha. */
function agruparPorCategoria(gastos) {
  const grupos = new Map();
  for (const gasto of gastos) {
    if (!grupos.has(gasto.categoria)) grupos.set(gasto.categoria, { nome: gasto.categoria, itens: [], previsto: 0, pago: 0 });
    const grupo = grupos.get(gasto.categoria);
    grupo.itens.push(gasto);
    grupo.previsto += gasto.previsto;
    grupo.pago += gasto.pago;
  }
  return [...grupos.values()].map((g, i) => ({ ...g, cor: CORES[i % CORES.length] }));
}

export function renderizarGastos(linhas) {
  const gastos = lerGastos(linhas);
  const categorias = agruparPorCategoria(gastos);
  renderizarOrcamento(categorias);
  renderizarGrafico(categorias);
  renderizarContas(gastos, categorias);
}

function renderizarOrcamento(categorias) {
  const corpo = document.getElementById('tabela-orcamento');
  if (!categorias.length) {
    corpo.innerHTML = '<tr><td colspan="2" class="text-secondary">Nenhum gasto cadastrado ainda.</td></tr>';
    return;
  }

  corpo.innerHTML = categorias.map((cat) => `
    <tr class="linha-categoria">
      <td><span class="marcador-cor" style="background:${cat.cor}"></span>${escaparHtml(cat.nome)}</td>
      <td class="text-end valor">${formatarMoeda(cat.previsto)}</td>
    </tr>
    ${cat.itens.map((item) => `
      <tr class="item-orcamento">
        <td>${escaparHtml(item.descricao)}${item.pago > 0 ? ' <span class="badge rounded-pill etapa-status etapa-status--concluido">pago</span>' : ''}</td>
        <td class="text-end valor">${formatarMoeda(item.previsto)}</td>
      </tr>`).join('')}
  `).join('');

  const total = categorias.reduce((soma, c) => soma + c.previsto, 0);
  document.getElementById('total-orcamento').textContent = formatarMoeda(total);
}

let grafico;

function renderizarGrafico(categorias) {
  const canvas = document.getElementById('grafico-orcamento');
  if (!window.Chart || !canvas) {
    canvas?.closest('.grafico-wrap')?.replaceChildren(Object.assign(document.createElement('p'), {
      className: "small text-secondary mb-0", textContent: 'Gráfico indisponível no momento.'
    }));
    return;
  }

  grafico?.destroy();
  grafico = new window.Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: categorias.map((c) => c.nome),
      datasets: [{
        data: categorias.map((c) => c.previsto),
        backgroundColor: categorias.map((c) => c.cor),
        borderColor: '#fff',
        borderWidth: 3,
        hoverOffset: 8
      }]
    },
    options: {
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'rectRounded', padding: 14 } },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = total ? Math.round((ctx.parsed / total) * 100) : 0;
              return ` ${ctx.label}: ${formatarMoeda(ctx.parsed)} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

function renderizarContas(gastos, categorias) {
  const corpo = document.getElementById('tabela-contas');
  const pagos = gastos
    .filter((g) => g.pago > 0)
    .sort((a, b) => (b.data?.getTime() ?? 0) - (a.data?.getTime() ?? 0));

  if (!pagos.length) {
    corpo.innerHTML = '<tr><td colspan="4" class="text-secondary">Nenhum gasto pago com doações até agora.</td></tr>';
  } else {
    corpo.innerHTML = pagos.map((g) => {
      const diferenca = g.previsto - g.pago;
      let nota = '';
      if (g.previsto > 0 && Math.abs(diferenca) >= 0.01) {
        nota = diferenca > 0
          ? `<span class="d-block small text-success">${formatarMoeda(diferenca)} abaixo do previsto</span>`
          : `<span class="d-block small text-danger">${formatarMoeda(-diferenca)} acima do previsto</span>`;
      }
      return `
        <tr>
          <td class="valor">${formatarData(g.data)}</td>
          <td>${escaparHtml(g.descricao)}<small class="d-block text-body-secondary">${escaparHtml(g.categoria)}</small></td>
          <td class="text-end valor">${formatarMoeda(g.previsto)}</td>
          <td class="text-end valor fw-semibold">${formatarMoeda(g.pago)}${nota}</td>
        </tr>`;
    }).join('');
  }

  const totalPago = pagos.reduce((soma, g) => soma + g.pago, 0);
  document.getElementById('total-contas').textContent = formatarMoeda(totalPago);

  document.getElementById('categorias-contas').innerHTML = categorias.map((cat) => {
    const pct = cat.previsto > 0 ? Math.min((cat.pago / cat.previsto) * 100, 100) : 0;
    return `
      <div class="categoria-pagamento">
        <div class="d-flex justify-content-between small mb-1">
          <span><span class="marcador-cor" style="background:${cat.cor}"></span>${escaparHtml(cat.nome)}</span>
          <span class="valor">${formatarMoeda(cat.pago)} <span class="text-body-secondary">de ${formatarMoeda(cat.previsto)}</span></span>
        </div>
        <div class="progress" role="progressbar" aria-label="${escaparHtml(cat.nome)}: pago em relação ao previsto" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}">
          <div class="progress-bar" style="width:${pct}%"></div>
        </div>
      </div>`;
  }).join('') || '<p class="small text-secondary mb-0">Sem categorias.</p>';
}
