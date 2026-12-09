/* Partes que vêm do data/config.json: nome, Pix, contatos e galeria. */
import { escaparHtml } from './utils.js';

export function aplicarConfig(config) {
  document.querySelectorAll('[data-config]').forEach((el) => {
    const valor = config[el.dataset.config];
    if (valor) el.textContent = valor;
  });

  const pix = config.pix ?? {};
  document.getElementById('pix-chave').value = pix.chave ?? '';
  document.getElementById('pix-codigo').value = pix.copiaCola ?? '';
  document.getElementById('pix-titular').textContent = pix.titular || '—';
  document.getElementById('pix-banco').textContent = pix.banco || '';
  if (pix.qrcode) document.getElementById('pix-qr').src = pix.qrcode;

  aplicarContatos(config.contatos ?? {});
  renderizarGaleria(config.fotos ?? []);
}

function aplicarContatos(contatos) {
  const enderecos = {
    linkedin: contatos.linkedin || '',
    email: contatos.email ? `mailto:${contatos.email}` : ''
  };
  const textos = { linkedin: contatos.linkedin || '', email: contatos.email || '' };

  document.querySelectorAll('[data-contato]').forEach((link) => {
    const tipo = link.dataset.contato;
    if (!enderecos[tipo]) {
      (link.closest('li') ?? link).hidden = true;
      return;
    }
    link.href = enderecos[tipo];
    if (link.hasAttribute('data-contato-texto')) link.textContent = textos[tipo];
  });
}

function renderizarGaleria(fotos) {
  const galeria = document.getElementById('galeria-fotos');
  if (!fotos.length) {
    galeria.closest('section').hidden = true;
    return;
  }

  galeria.innerHTML = fotos.map((foto) => `
    <figure>
      <img src="${escaparHtml(foto.arquivo)}" alt="${escaparHtml(foto.legenda ?? '')}" loading="lazy">
      ${foto.legenda ? `<figcaption>${escaparHtml(foto.legenda)}</figcaption>` : ''}
    </figure>`).join('');
}

/** Botões "Copiar" do Pix. */
export function ativarBotoesDeCopia() {
  document.querySelectorAll('[data-copiar]').forEach((botao) => {
    const textoOriginal = botao.textContent;
    botao.addEventListener('click', async () => {
      const campo = document.getElementById(botao.dataset.copiar);
      if (!campo?.value) return;
      try {
        await navigator.clipboard.writeText(campo.value);
      } catch {
        campo.select();
        document.execCommand('copy');
      }
      botao.textContent = 'Copiado!';
      setTimeout(() => { botao.textContent = textoOriginal; }, 2000);
    });
  });
}
