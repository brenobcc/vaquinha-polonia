/* Lista das etapas com o estágio atual do intercâmbio. */
import { escaparHtml, formatarData, normalizar, parseData } from './utils.js';

const ROTULOS = {
  concluido: 'Concluído',
  andamento: 'Em andamento',
  pendente: 'Pendente'
};

function lerStatus(texto) {
  const s = normalizar(texto);
  if (s.startsWith('conclu') || s === 'feito' || s === 'ok') return 'concluido';
  if (s.includes('andamento') || s.startsWith('fazendo')) return 'andamento';
  return 'pendente';
}

export function renderizarEtapas(linhas) {
  const lista = document.getElementById('lista-etapas');
  const atual = document.getElementById('etapa-atual');
  const resumo = document.getElementById('etapas-resumo');

  const etapas = linhas
    .map((l, i) => ({
      ordem: Number(l.ordem) || i + 1,
      nome: l.etapa || `Etapa ${i + 1}`,
      status: lerStatus(l.status),
      data: parseData(l.data),
      descricao: l.descricao || ''
    }))
    .sort((a, b) => a.ordem - b.ordem);

  if (!etapas.length) {
    atual.innerHTML = '<p class="small text-secondary mb-0">Nenhuma etapa cadastrada ainda.</p>';
    lista.innerHTML = '';
    return;
  }

  lista.innerHTML = etapas.map((etapa, i) => `
    <li class="list-group-item d-flex gap-3 align-items-start etapa--${etapa.status}"${etapa.status === 'andamento' ? ' aria-current="step"' : ''}>
      <span class="etapa-posicao" aria-hidden="true">${etapa.status === 'concluido' ? '✓' : i + 1}</span>
      <div class="flex-grow-1">
        <div class="d-flex justify-content-between align-items-baseline gap-2">
          <span class="fw-semibold">${escaparHtml(etapa.nome)}</span>
          <span class="badge rounded-pill etapa-status etapa-status--${etapa.status}">${ROTULOS[etapa.status]}</span>
        </div>
        ${etapa.descricao || etapa.data ? `
        <div class="small text-secondary">
          ${etapa.data ? formatarData(etapa.data) : ''}${etapa.data && etapa.descricao ? ' · ' : ''}${escaparHtml(etapa.descricao)}
        </div>` : ''}
      </div>
    </li>`).join('');

  const concluidas = etapas.filter((e) => e.status === 'concluido').length;
  const emAndamento = etapas.filter((e) => e.status === 'andamento');
  const proxima = etapas.find((e) => e.status === 'pendente');
  const percentual = Math.round((concluidas / etapas.length) * 100);

  resumo.textContent = `${concluidas} de ${etapas.length} etapas concluídas.`;

  let titulo;
  if (emAndamento.length) {
    titulo = `Etapa atual: <strong>${emAndamento.map((e) => escaparHtml(e.nome)).join(', ')}</strong>`;
  } else if (proxima) {
    titulo = `Próxima etapa: <strong>${escaparHtml(proxima.nome)}</strong>`;
  } else {
    titulo = '<strong>Todas as etapas concluídas!</strong>';
  }

  atual.innerHTML = `
    <p class="small mb-2">${titulo}</p>
    <div class="progress" role="progressbar" aria-label="Etapas concluídas" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percentual}">
      <div class="progress-bar" style="width: ${percentual}%"></div>
    </div>`;
}
