# Vaquinha Erasmus 2027 · Rumo à Polônia

Site estático (HTML, CSS, JavaScript e Bootstrap) para divulgar a vaquinha do meu intercâmbio,
com meta, etapas da viagem, orçamento, prestação de contas e lista de doações.

Os números vêm de uma **planilha do Google** publicada em CSV. Assim dá para atualizar tudo pelo
celular, sem fazer commits. Enquanto a planilha não estiver configurada, o site usa os dados de
exemplo de `data/exemplo/`.

Endereço depois de publicado: **https://brenobcc.github.io/vaquinha-polonia/**

---

## O que editar e onde

| O quê | Onde |
|---|---|
| Textos (sobre mim, a viagem, por que peço ajuda, política do excedente) | `index.html`: procure por `EDITE AQUI` |
| Sua foto | Coloque em `assets/fotos/` e troque o `src` da `foto-perfil` em `index.html` |
| Nome, Pix, contatos, fotos da galeria e links da planilha | `data/config.json` |
| Doações, gastos, etapas, meta e data de embarque | Planilha do Google (veja abaixo) |

### Trocar o QR code do Pix
1. Gere o QR code no app do Banco do Brasil e salve a imagem, por exemplo `assets/pix-qrcode.png`.
2. Em `data/config.json`, atualize `pix.qrcode`, `pix.chave` e `pix.copiaCola` (o código "Pix copia e cola" que o banco mostra junto com o QR).

> Dica: use uma **chave aleatória** para não expor CPF, telefone ou e-mail.

---

## Configurar a planilha do Google

### 1. Criar a planilha e as abas
Crie uma planilha nova e mantenha o compartilhamento como **Restrito** (só você edita).
Crie estas abas com **exatamente** estes nomes e cabeçalhos na linha 1. Os arquivos em `planilha-modelo/`
podem ser importados em **Arquivo → Importar → Upload → Inserir nova(s) página(s)**.

| Aba | Colunas | Publicar? |
|---|---|---|
| `doacoes_privado` | `data`, `nome`, `valor`, `anonimo`, `observacao` | **Não. Nunca publique esta aba.** |
| `doacoes` | `data`, `nome`, `valor` (preenchidas por fórmulas) | Sim |
| `gastos` | `categoria`, `descricao`, `previsto`, `pago`, `data_pagamento` | Sim |
| `etapas` | `ordem`, `etapa`, `status`, `data`, `descricao` | Sim |
| `resumo` | `chave`, `valor` (linhas `meta` e `embarque`) | Sim |

**Como preencher:**
- `doacoes_privado`: você registra cada doação aqui, com o nome completo. Em `anonimo`, escreva `sim` para mostrar "Anônimo" no site.
- `gastos`: cada linha é um item do orçamento. `previsto` é o valor estimado. `pago` é o valor efetivamente pago **com dinheiro doado** (deixe vazio enquanto não pagar). Itens com `pago` aparecem na prestação de contas.
- `etapas`: `status` pode ser `concluido`, `andamento` ou `pendente`.
- `resumo`: `meta` é o valor da meta (se ficar vazio, o site usa o total do orçamento); `embarque` é a data e a hora, por exemplo `15/02/2027 08:00`.
- Datas no formato `dd/mm/aaaa` e valores como `1.234,56` funcionam normalmente.

### 2. Fórmulas da aba pública `doacoes`
Essa aba copia os dados da aba privada, **já com o nome abreviado** (ex.: "Maria Silva" vira "Ma*** S.").
Assim o nome completo nunca fica público. Deixe a linha 1 com `data`, `nome`, `valor` e cole na linha 2:

**A2**
```
=ARRAYFORMULA(IF(doacoes_privado!C2:C="";"";TEXT(doacoes_privado!A2:A;"yyyy-mm-dd")))
```
**B2**
```
=ARRAYFORMULA(IF(doacoes_privado!C2:C="";"";IF((LOWER(doacoes_privado!D2:D)="sim")+(TRIM(doacoes_privado!B2:B)="");"Anônimo";LEFT(TRIM(doacoes_privado!B2:B);2)&"***"&IFERROR(" "&LEFT(REGEXEXTRACT(TRIM(doacoes_privado!B2:B);" (\S+)$");1)&".";""))))
```
**C2**
```
=ARRAYFORMULA(IF(doacoes_privado!C2:C="";"";doacoes_privado!C2:C))
```
> Se a sua planilha estiver configurada em inglês (Estados Unidos), troque os `;` por `,`.

### 3. Publicar as abas em CSV
1. **Arquivo → Compartilhar → Publicar na Web**.
2. Em **Link**, escolha a aba (`resumo`, `etapas`, `gastos` ou `doacoes`) e o formato **Valores separados por vírgula (.csv)**. Clique em **Publicar**.
3. Copie o link gerado e repita para cada uma das 4 abas.
4. **Nunca** escolha "Documento inteiro" nem a aba `doacoes_privado`.
5. Cole os links em `data/config.json`:
   ```json
   "planilha": {
     "resumo": "https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv",
     "etapas": "...",
     "gastos": "...",
     "doacoes": "..."
   }
   ```
6. Faça o commit desse arquivo. A partir daí, basta editar a planilha. O Google leva **até cerca de 5 minutos** para atualizar o CSV publicado.

Quando os 4 links estiverem preenchidos, o aviso amarelo de "dados de exemplo" some do site.

---

## Ver o site no computador
O site precisa de um servidor local, porque o navegador bloqueia a leitura de arquivos abrindo o `index.html` direto. Na pasta do projeto:

```
python -m http.server 8000
```
Depois abra http://localhost:8000.

## Publicar no GitHub Pages
1. Envie os arquivos para o repositório `brenobcc/vaquinha-polonia` (branch `main`).
2. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, pasta `/ (root)`, **Save**.
3. Em 1 ou 2 minutos o site fica disponível em https://brenobcc.github.io/vaquinha-polonia/.

> No plano gratuito do GitHub, o repositório precisa ser **público** para usar o Pages. Não coloque
> dados pessoais de doadores no repositório; eles ficam só na aba privada da planilha.

## Estrutura

```
index.html              página única com todas as seções
css/style.css           ajustes sobre o Bootstrap (cores da UE, do Brasil e da Polônia nos detalhes)
js/main.js              carrega os dados e monta a página
js/dados.js             lê o config.json e os CSVs (planilha ou exemplo)
js/painel.js            meta, arrecadado, restante, saldo e contagem regressiva
js/etapas.js            linha do tempo das etapas
js/gastos.js            orçamento, gráfico e prestação de contas
js/doacoes.js           lista de doações com busca, ordenação e paginação
js/pagina.js            Pix, contatos e galeria
js/utils.js             formatação de valores e datas
data/config.json        configurações gerais e links da planilha
data/exemplo/           dados fictícios usados enquanto a planilha não existe
planilha-modelo/        modelos para importar no Google Sheets
assets/                 imagens (favicon, QR code, fotos)
```
