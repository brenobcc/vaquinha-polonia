/* Tabela de gastos: valor previsto de cada item e quanto já foi pago com as doações. */
import { escaparHtml, formatarMoeda, parseValor } from './utils.js';

export function renderizarGastos(linhas) {
  const corpo = document.getElementById('tabela-gastos');
  const gastos = linhas.map((l) => ({
    descricao: l.descricao || '—',
    previsto: parseValor(l.previsto),
    pago: parseValor(l.pago)
  }));

  if (!gastos.length) {
    corpo.innerHTML = '<tr><td colspan="3" class="text-secondary">Nenhum gasto cadastrado.</td></tr>';
  } else {
    corpo.innerHTML = gastos.map((g) => `
      <tr>
        <td>${escaparHtml(g.descricao)}</td>
        <td class="text-end valor">${formatarMoeda(g.previsto)}</td>
        <td class="text-end valor">${g.pago > 0 ? formatarMoeda(g.pago) : '<span class="text-secondary">—</span>'}</td>
      </tr>`).join('');
  }

  const soma = (campo) => gastos.reduce((total, g) => total + g[campo], 0);
  document.getElementById('total-previsto').textContent = formatarMoeda(soma('previsto'));
  document.getElementById('total-pago').textContent = formatarMoeda(soma('pago'));
}
