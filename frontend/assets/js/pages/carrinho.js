import { apiGet } from '../services/api.js';

const API_URL = 'http://localhost:8000';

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

function obterUsuarioLogado() {
  const chavesPossiveis = ['bigscreen_user', 'usuarioLogado', 'usuario', 'user', 'cliente'];
  for (const chave of chavesPossiveis) {
    const raw = localStorage.getItem(chave) || sessionStorage.getItem(chave);
    if (raw) {
      try {
        const obj = JSON.parse(raw);
        if (obj && (obj.cpf || obj.cpf_cliente || obj.email)) {
          return {
            cpf: obj.cpf || obj.cpf_cliente || '',
            email: obj.email || '',
            nome: obj.nome || obj.email || 'Cliente'
          };
        }
      } catch {
        // ignora JSON inválido
      }
    }
  }
  return null;
}

function formatarMoeda(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function normalizarLista(res, chave) {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res[chave])) return res[chave];
  return [];
}

async function postJson(endpoint, body) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Erro ${response.status} em ${endpoint}: ${errText}`);
  }

  return response.json();
}

/* =========================================
   1. RENDERIZAÇÃO DO CARRINHO
   ========================================= */
function renderizarCarrinho() {
  const carrinho = obterCarrinho();
  const listaEl = document.getElementById('lista-itens-carrinho');
  const vazioEl = document.getElementById('carrinho-vazio');
  const asideEl = document.getElementById('aside-resumo');
  const btnLimpar = document.getElementById('btn-limpar-carrinho');

  if (carrinho.length === 0) {
    listaEl.innerHTML = '';
    vazioEl.style.display = 'block';
    asideEl.style.display = 'none';
    btnLimpar.style.display = 'none';
    return;
  }

  vazioEl.style.display = 'none';
  asideEl.style.display = 'flex';
  btnLimpar.style.display = 'inline-block';

  let totalIngressos = 0;
  let totalBomboniere = 0;

  listaEl.innerHTML = carrinho
    .map((item, index) => {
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

      totalIngressos += subIng;
      totalBomboniere += subBomb;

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
                  .map((b) => `<span class="tag-pill">${b.quantidade}x ${b.nome}</span>`)
                  .join('')}
              </div>
            </div>
          `
          : '';

      return `
        <article class="carrinho-item-card">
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

  // Eventos de remover item individual
  listaEl.querySelectorAll('.btn-remover-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.index);
      const atual = obterCarrinho();
      atual.splice(idx, 1);
      salvarCarrinho(atual);
      renderizarCarrinho();
    });
  });

  // Atualiza totais do resumo lateral
  const totalGeral = totalIngressos + totalBomboniere;
  document.getElementById('resumo-qtd-pedidos').textContent = String(carrinho.length);
  document.getElementById('resumo-subtotal-ingressos').textContent = formatarMoeda(totalIngressos);
  document.getElementById('resumo-subtotal-bomboniere').textContent = formatarMoeda(totalBomboniere);
  document.getElementById('resumo-total-geral').textContent = formatarMoeda(totalGeral);

  atualizarStatusLogin();
}

/* =========================================
   2. STATUS DE LOGIN & BOTÃO DE PAGAMENTO
   ========================================= */
function atualizarStatusLogin() {
  const box = document.getElementById('box-status-login');
  const btnFinalizar = document.getElementById('btn-finalizar-carrinho');
  const usuario = obterUsuarioLogado();

  if (usuario) {
    box.innerHTML = `
      <div style="background: rgba(22, 163, 74, 0.12); border: 1px solid #16a34a; border-radius: 6px; padding: 12px 14px; margin-bottom: 16px;">
        <strong style="color: #4ade80; display: block; font-size: 0.86rem;">✓ Conectado como ${usuario.nome}</strong>
        <span style="color: #d1d5db; font-size: 0.78rem;">Pronto para finalizar sua compra.</span>
      </div>
    `;
    btnFinalizar.textContent = 'Finalizar Compra';
  } else {
    box.innerHTML = `
      <div style="background: rgba(217, 35, 46, 0.12); border: 1px solid #d9232e; border-radius: 6px; padding: 12px 14px; margin-bottom: 16px;">
        <strong style="color: #f87171; display: block; font-size: 0.86rem;">Login necessário para pagar</strong>
        <span style="color: #d1d5db; font-size: 0.78rem;">Seus itens estão salvos. Entre na conta para concluir o pagamento.</span>
      </div>
    `;
    btnFinalizar.textContent = 'Fazer Login para Finalizar';
  }
}

document.getElementById('btn-limpar-carrinho').addEventListener('click', () => {
  if (confirm('Deseja remover todos os itens do carrinho?')) {
    localStorage.removeItem('bigscreen_carrinho');
    renderizarCarrinho();
  }
});

document.querySelectorAll('.forma-opcao').forEach((card) => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.forma-opcao').forEach((c) => c.classList.remove('selecionada'));
    card.classList.add('selecionada');
    card.querySelector('input').checked = true;
  });
});

/* =========================================
   3. PROCESSAMENTO DO PAGAMENTO NO BANCO
   ========================================= */
document.getElementById('btn-finalizar-carrinho').addEventListener('click', async () => {
  const usuario = obterUsuarioLogado();
  if (!usuario) {
    sessionStorage.setItem('bigscreen_redirect_after_login', '../cliente/carrinho.html');
    window.location.href = '../auth/login.html';
    return;
  }

  const carrinho = obterCarrinho();
  if (carrinho.length === 0) return;

  const btnFinalizar = document.getElementById('btn-finalizar-carrinho');
  btnFinalizar.disabled = true;
  btnFinalizar.textContent = 'Processando pedidos...';

  try {
    let cpfCliente = usuario.cpf;
    if (!cpfCliente && usuario.email) {
      const pessoasRes = await apiGet(`/pessoa?email=${encodeURIComponent(usuario.email)}`);
      const pessoas = normalizarLista(pessoasRes, 'pessoas');
      if (pessoas.length > 0) {
        cpfCliente = Array.isArray(pessoas[0]) ? pessoas[0][0] : pessoas[0].cpf;
      }
    }

    if (!cpfCliente) {
      throw new Error('CPF do cliente logado não encontrado.');
    }

    const formaPagamento = document.querySelector('input[name="forma_pagamento"]:checked').value;

    // Processa cada pedido guardado no carrinho
    for (let i = 0; i < carrinho.length; i++) {
      const item = carrinho[i];
      const agora = new Date();
      const nf = `NF-${agora.getFullYear()}-${Date.now()}-${i + 1}`;
      const dataHoje = agora.toISOString().split('T')[0];
      const horaAgora = agora.toTimeString().slice(0, 8);

      // 1. Cria Pagamento
      await postJson('/pagamento', {
        nf,
        data: dataHoje,
        hora: horaAgora,
        forma: formaPagamento
      });

      // 2. Cria Pedido
      await postJson('/pedido', {
        valor: item.total,
        cpf_cliente: cpfCliente,
        nf_pagamento: nf
      });

      // 3. Recupera o id_compra gerado
      const pedidosRes = await apiGet(`/pedido?nf_pagamento=${encodeURIComponent(nf)}`);
      const pedidosLista = normalizarLista(pedidosRes, 'pedidos');
      const ultimoPedido = pedidosLista[pedidosLista.length - 1];
      const idCompra = Array.isArray(ultimoPedido)
        ? Number(ultimoPedido[0])
        : Number(ultimoPedido?.id_compra);

      if (!idCompra) {
        throw new Error('Falha ao obter o ID do pedido criado.');
      }

      // 4. Registra cada Ingresso
      await Promise.all(
        (item.ingressos || []).map((ing) =>
          postJson('/ingresso', {
            preco: ing.preco,
            categoria: ing.categoria,
            id_compra: idCompra,
            dia: item.sessao.dia,
            horario: item.sessao.horario,
            id_sala: item.sessao.id_sala,
            numero_assento: ing.numero_assento
          })
        )
      );

      // 5. Registra itens da Bomboniere
      if (item.bomboniere && item.bomboniere.length > 0) {
        await Promise.all(
          item.bomboniere.map((prod) =>
            postJson('/pedido_produto', {
              id_compra: idCompra,
              id_prod: prod.id_prod,
              quantidade: prod.quantidade
            })
          )
        );
      }
    }

    // Limpa o carrinho após concluir todos os pedidos
    localStorage.removeItem('bigscreen_carrinho');
    alert('Todos os pedidos do carrinho foram finalizados com sucesso!');
    window.location.href = './meus_pedidos.html';
  } catch (err) {
    console.error('Erro ao finalizar carrinho:', err);
    alert('Não foi possível concluir o pagamento. Verifique se seu cadastro de cliente está ativo.');
    btnFinalizar.disabled = false;
    btnFinalizar.textContent = 'Finalizar Compra';
  }
});

renderizarCarrinho();