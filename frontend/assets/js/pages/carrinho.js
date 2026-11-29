function obterCarrinho() {
  try {
    return JSON.parse(localStorage.getItem('bigscreen_carrinho') || '[]');
  } catch {
    return [];
  }
}

function salvarCarrinho(lista) {
  localStorage.setItem('bigscreen_carrinho', JSON.stringify(lista));
}

function formatarMoeda(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

let indicesSelecionados = new Set();

function inicializarSelecaoPadrao() {
  const carrinho = obterCarrinho();
  indicesSelecionados = new Set(carrinho.map((_, idx) => idx));
}

/* =========================================
   1. RENDERIZAÇÃO DO CARRINHO
   ========================================= */
function renderizarCarrinho() {
  const carrinho = obterCarrinho();
  const listaEl = document.getElementById('lista-itens-carrinho');
  const vazioEl = document.getElementById('carrinho-vazio');
  const asideEl = document.getElementById('aside-resumo');
  const acoesTopoEl = document.getElementById('carrinho-acoes-topo');

  if (carrinho.length === 0) {
    listaEl.innerHTML = '';
    vazioEl.style.display = 'block';
    asideEl.style.display = 'none';
    acoesTopoEl.style.display = 'none';
    return;
  }

  vazioEl.style.display = 'none';
  asideEl.style.display = 'flex';
  acoesTopoEl.style.display = 'flex';

  listaEl.innerHTML = carrinho
    .map((item, index) => {
      const estaSelecionado = indicesSelecionados.has(index);

      // CASO 1: Produto avulso adicionado pela página de Produtos / Bomboniere
      if (item.tipo === 'produto') {
        const qtd = Number(item.quantidade || 1);
        const valorUnit = Number(item.valor || 0);
        const subItem = valorUnit * qtd;
        const posterProd = item.imagem || '../../assets/img/icons/Popcorn.svg';

        return `
          <article class="carrinho-item-card ${estaSelecionado ? 'selecionado' : 'nao-selecionado'}">
            <div class="carrinho-item__checkbox">
              <input
                type="checkbox"
                class="check-item-carrinho"
                data-index="${index}"
                ${estaSelecionado ? 'checked' : ''}
                aria-label="Selecionar produto ${item.nome}"
              />
            </div>

            <img src="${posterProd}" alt="${item.nome}" class="carrinho-item__poster" style="object-fit: cover; background: #fff;" />

            <div class="carrinho-item__conteudo">
              <div class="carrinho-item__topo">
                <div>
                  <h2 class="carrinho-item__titulo">${item.nome}</h2>
                  <div class="carrinho-item__meta">
                    Bomboniere • ${item.tamanho || 'Tamanho único'} • ${formatarMoeda(valorUnit)} un.
                  </div>
                </div>
                <button type="button" class="btn-remover-item" data-index="${index}">
                  Remover
                </button>
              </div>

              <div class="carrinho-item__detalhes">
                <div class="detalhe-tag-grupo">
                  <span class="label">Bomboniere</span>
                  <div class="tags-wrap">
                    <span class="tag-pill">${qtd}x ${item.nome}</span>
                  </div>
                </div>
              </div>

              <div class="carrinho-item__subtotal">
                <span>Subtotal do pedido:</span>
                <strong>${formatarMoeda(subItem)}</strong>
              </div>
            </div>
          </article>
        `;
      }

      // CASO 2: Pedido de Sessão + Ingressos (+ eventual bomboniere vinculada) - LÓGICA ORIGINAL INTACTA
      const titulo = item.filme?.titulo || 'Sessão de Cinema';
      const poster = item.filme?.poster || '';
      const nomeCinema = item.cinema?.nome || 'Cinema';
      const formato = item.sala?.formato_exibicao || '2D';
      const hora = (item.sessao?.horario || '').slice(0, 5);
      const [, mes, dia] = (item.sessao?.dia || '').split('-');
      const dataFmt = dia && mes ? `${dia}/${mes}` : item.sessao?.dia || '';

      const subIng = (item.ingressos || []).reduce((acc, i) => acc + Number(i.preco), 0);
      const subBomb = (item.bomboniere || []).reduce((acc, b) => acc + Number(b.totalItem), 0);
      const subItem = subIng + subBomb;

      const tagsIngressos = (item.ingressos || [])
        .map(
          (ing) =>
            `<span class="tag-pill tag-pill--assento">${ing.numero_assento} (${ing.categoria})</span>`
        )
        .join('');

      const tagsBomboniere =
        item.bomboniere && item.bomboniere.length > 0
          ? `
            <div class="detalhe-tag-grupo">
              <span class="label">Bomboniere</span>
              <div class="tags-wrap">
                ${item.bomboniere
                  .map((b) => `<span class="tag-pill">${b.quantidade}x${b.nome}</span>`)
                  .join('')}
              </div>
            </div>
          `
          : '';

      return `
        <article class="carrinho-item-card ${estaSelecionado ? 'selecionado' : 'nao-selecionado'}">
          <div class="carrinho-item__checkbox">
            <input
              type="checkbox"
              class="check-item-carrinho"
              data-index="${index}"
              ${estaSelecionado ? 'checked' : ''}
              aria-label="Selecionar pedido ${titulo}"
            />
          </div>

          <img src="${poster}" alt="${titulo}" class="carrinho-item__poster" />

          <div class="carrinho-item__conteudo">
            <div class="carrinho-item__topo">
              <div>
                <h2 class="carrinho-item__titulo">${titulo}</h2>
                <div class="carrinho-item__meta">
                  ${nomeCinema} • Sala ${item.sessao?.id_sala} (${formato}) • ${dataFmt} às ${hora}
                </div>
              </div>
              <button type="button" class="btn-remover-item" data-index="${index}">
                Remover
              </button>
            </div>

            <div class="carrinho-item__detalhes">
              <div class="detalhe-tag-grupo">
                <span class="label">Assentos</span>
                <div class="tags-wrap">${tagsIngressos}</div>
              </div>
              ${tagsBomboniere}
            </div>

            <div class="carrinho-item__subtotal">
              <span>Subtotal do pedido:</span>
              <strong>${formatarMoeda(subItem)}</strong>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  listaEl.querySelectorAll('.check-item-carrinho').forEach((chk) => {
    chk.addEventListener('change', (e) => {
      const idx = Number(e.target.dataset.index);
      if (e.target.checked) {
        indicesSelecionados.add(idx);
      } else {
        indicesSelecionados.delete(idx);
      }
      sincronizarCheckboxTodos();
      atualizarResumoSelecionados();

      const card = e.target.closest('.carrinho-item-card');
      card.classList.toggle('selecionado', e.target.checked);
      card.classList.toggle('nao-selecionado', !e.target.checked);
    });
  });

  listaEl.querySelectorAll('.btn-remover-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.index);
      const atual = obterCarrinho();
      atual.splice(idx, 1);
      salvarCarrinho(atual);
      inicializarSelecaoPadrao();
      renderizarCarrinho();
    });
  });

  sincronizarCheckboxTodos();
  atualizarResumoSelecionados();
}

function sincronizarCheckboxTodos() {
  const carrinho = obterCarrinho();
  const checkTodos = document.getElementById('check-selecionar-todos');
  if (!checkTodos) return;
  checkTodos.checked = carrinho.length > 0 && indicesSelecionados.size === carrinho.length;
}

function atualizarResumoSelecionados() {
  const carrinho = obterCarrinho();
  let totalIngressos = 0;
  let totalBomboniere = 0;

  indicesSelecionados.forEach((idx) => {
    const item = carrinho[idx];
    if (!item) return;

    if (item.tipo === 'produto') {
      totalBomboniere += Number(item.valor || 0) * Number(item.quantidade || 1);
    } else {
      totalIngressos += (item.ingressos || []).reduce((acc, i) => acc + Number(i.preco), 0);
      totalBomboniere += (item.bomboniere || []).reduce((acc, b) => acc + Number(b.totalItem), 0);
    }
  });

  const totalGeral = totalIngressos + totalBomboniere;
  document.getElementById('resumo-qtd-pedidos').textContent = String(indicesSelecionados.size);
  document.getElementById('resumo-subtotal-ingressos').textContent = formatarMoeda(totalIngressos);
  document.getElementById('resumo-subtotal-bomboniere').textContent = formatarMoeda(totalBomboniere);
  document.getElementById('resumo-total-geral').textContent = formatarMoeda(totalGeral);

  const btnFinalizar = document.getElementById('btn-finalizar-carrinho');
  btnFinalizar.disabled = indicesSelecionados.size === 0;
}

/* =========================================
   2. AÇÕES DO CARRINHO -> ENVIAR PARA COMPRA.HTML?ORIGEM=CARRINHO
   ========================================= */
document.getElementById('check-selecionar-todos').addEventListener('change', (e) => {
  const carrinho = obterCarrinho();
  if (e.target.checked) {
    indicesSelecionados = new Set(carrinho.map((_, idx) => idx));
  } else {
    indicesSelecionados.clear();
  }
  renderizarCarrinho();
});

document.getElementById('btn-limpar-carrinho').addEventListener('click', () => {
  if (confirm('Deseja remover todos os itens do carrinho?')) {
    localStorage.removeItem('bigscreen_carrinho');
    indicesSelecionados.clear();
    renderizarCarrinho();
  }
});

document.getElementById('btn-finalizar-carrinho').addEventListener('click', () => {
  const carrinho = obterCarrinho();
  const itensParaComprar = [];
  const indicesEscolhidos = Array.from(indicesSelecionados).sort((a, b) => a - b);

  indicesEscolhidos.forEach((idx) => {
    if (carrinho[idx]) {
      itensParaComprar.push({
        ...carrinho[idx],
        _indiceOriginalCarrinho: idx
      });
    }
  });

  if (itensParaComprar.length === 0) {
    alert('Selecione pelo menos um pedido para finalizar a compra.');
    return;
  }

  sessionStorage.setItem(
    'bigscreen_checkout_carrinho',
    JSON.stringify({
      origem: 'carrinho',
      itens: itensParaComprar
    })
  );

  window.location.href = './compra.html?origem=carrinho';
});

inicializarSelecaoPadrao();
renderizarCarrinho();