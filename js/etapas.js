/* Lista das etapas do intercâmbio: concluídas (✓), em andamento e pendentes. */
import { escaparHtml, formatarData, normalizar, parseData } from './utils.js';

function lerStatus(texto) {
  const s = normalizar(texto);
  if (s.startsWith('conclu') || s === 'feito' || s === 'ok') return 'concluido';
  if (s.includes('andamento') || s.startsWith('fazendo')) return 'andamento';
  return 'pendente';
}

export function renderizarEtapas(linhas) {
  const lista = document.getElementById('lista-etapas');

  const etapas = linhas
    .map((l, i) => ({
      ordem: Number(l.ordem) || i + 1,
      nome: l.etapa || `Etapa ${i + 1}`,
      status: lerStatus(l.status),
      data: parseData(l.data)
    }))
    .sort((a, b) => a.ordem - b.ordem);

  if (!etapas.length) {
    lista.innerHTML = '<li class="list-group-item small text-secondary">Nenhuma etapa cadastrada.</li>';
    return;
  }

  lista.innerHTML = etapas.map((etapa, i) => {
    const andamento = etapa.status === 'andamento';
    const direita = andamento ? 'em andamento' : (etapa.data ? formatarData(etapa.data) : '');
    return `
      <li class="list-group-item d-flex align-items-center gap-3 etapa--${etapa.status}"${andamento ? ' aria-current="step"' : ''}>
        <span class="etapa-posicao" aria-hidden="true">${etapa.status === 'concluido' ? '✓' : i + 1}</span>
        <span class="flex-grow-1">${escaparHtml(etapa.nome)}</span>
        <span class="small text-secondary text-nowrap">${direita}</span>
        ${etapa.status === 'concluido' ? '<span class="visually-hidden">(concluída)</span>' : ''}
      </li>`;
  }).join('');
}
