import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';
import { apiGet } from '../services/api.js';

const API_URL = 'http://localhost:8000';

const CATEGORIAS_INGRESSO = [
  { id: 'Inteira', nome: 'Inteira', preco: 40.00, desc: 'Ingresso padrão' },
  { id: 'Meia', nome: 'Meia Entrada', preco: 20.00, desc: 'Estudante, Idoso, PCD ou Prof. Educação' },
  { id: 'Clube Big Screen', nome: 'Clube Big Screen (30% OFF)', preco: 28.00, desc: 'Desconto exclusivo assinantes' }
];

// Recupera a seleção vinda de assentos.html
const selecaoSalva = JSON.parse(sessionStorage.getItem('bigscreen_selecao') || 'null');

if (!selecaoSalva || !selecaoSalva.assentos || selecaoSalva.assentos.length === 0) {
  alert('Nenhum assento selecionado. Retornando para seleção de filmes.');
  window.location.href = './filmes.html';
}

const { sessao, assentos } = selecaoSalva;

// Estado da compra
let etapaAtual = 1;
let filmeAtual = null;
let cinemaAtual = null;
let salaAtual = null;

// Restaura categorias se voltou do login
const ingressosEscolhidos = selecaoSalva.ingressosEscolhidos || assentos.map((num) => ({
  numero_assento: num,
  categoria: 'Inteira',
  preco: 40.00
}));

let produtosBomboniere = [];
const quantidadesBomboniere = new Map(selecaoSalva.quantidadesBomboniere || []);

/* =========================================
   HELPER: IDENTIFICA USUÁRIO LOGADO NA CACHE
   ========================================= */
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
            nome: obj.nome || obj.email || 'Cliente'
          };
        }
      } catch {
        // ignora se não for JSON válido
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
   1. INICIALIZAÇÃO DE DADOS
   ========================================= */
async function inicializar() {
  renderizarEtapaIngressos();
  atualizarStatusLoginPagamento();
  atualizarResumo();

  try {
    const [filmes, cinemas, resSalas, resProdutos] = await Promise.all([
      listarFilmes().catch(() => []),
      listarCinemas().catch(() => []),
      apiGet('/sala').catch(() => []),
      apiGet('/bomboniere').catch(() => [])
    ]);

    filmeAtual = filmes.find((f) => Number(f.id_filme) === Number(sessao.id_filme)) || null;
    cinemaAtual = cinemas.find((c) => Number(c.id_cinema) === Number(sessao.id_cinema)) || {};

    const salasRaw = normalizarLista(resSalas, 'salas');
    const salas = salasRaw.map((s) =>
      Array.isArray(s)
        ? { id_sala: s[0], num_assentos: s[1], formato_exibicao: s[2], id_cinema: s[3] }
        : s
    );
    salaAtual = salas.find((s) => Number(s.id_sala) === Number(sessao.id_sala)) || {};

    const prodsRaw = normalizarLista(resProdutos, 'produtos');
    produtosBomboniere = prodsRaw.map((p) =>
      Array.isArray(p)
        ? { id_prod: Number(p[0]), nome: p[1], valor: Number(p[2]) }
        : { id_prod: Number(p.id_prod ?? p.id_produto), nome: p.nome, valor: Number(p.valor) }
    );

    preencherCabecalhoResumo();
    renderizarEtapaBomboniere();
    atualizarResumo();

    // Se voltou do login direto para pagamento
    if (selecaoSalva.retornarParaPagamento) {
      irParaEtapa(3);
    }
  } catch (err) {
    console.error('Erro ao inicializar checkout:', err);
  }
}

function preencherCabecalhoResumo() {
  const nomeCinema = cinemaAtual?.nome || 'Cinema';
  const formato = salaAtual?.formato_exibicao || '2D';
  const hora = sessao.horario.slice(0, 5);
  const [, mes, dia] = sessao.dia.split('-');
  const dataFmt = dia && mes ? `${dia}/${mes}` : sessao.dia;

  if (filmeAtual) {
    document.getElementById('resumo-poster').src = filmeAtual.poster;
    document.getElementById('resumo-titulo').textContent = filmeAtual.titulo;
    document.getElementById('resumo-classificacao').textContent = filmeAtual.classificacao || '--';
    document.getElementById('resumo-audio').textContent = filmeAtual.audio || '--';
  }

  document.getElementById('resumo-formato').textContent = formato;
  document.getElementById('resumo-cinema-local').innerHTML = `${nomeCinema}<br>${cinemaAtual?.localizacao || ''}`;
  document.getElementById('resumo-sala').textContent = `SALA ${sessao.id_sala} - ${formato}`;
  document.getElementById('resumo-data-hora').textContent = `${dataFmt} ${hora}`;
}

/* =========================================
   2. STATUS DE LOGIN NA ETAPA 3 (SEM CPF MANUAL)
   ========================================= */
function atualizarStatusLoginPagamento() {
  const box = document.getElementById('box-status-login');
  if (!box) return;

  const usuario = obterUsuarioLogado();

  if (usuario) {
    box.innerHTML = `
      <div style="background: rgba(22, 163, 74, 0.12); border: 1px solid #16a34a; border-radius: 8px; padding: 14px 18px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <strong style="color: #4ade80; display: block; font-size: 0.92rem;">✓ Conta conectada</strong>
          <span style="color: #d1d5db; font-size: 0.85rem;">Os ingressos serão emitidos para <strong>${usuario.nome}</strong></span>
        </div>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div style="background: rgba(217, 35, 46, 0.12); border: 1px solid #d9232e; border-radius: 8px; padding: 16px 18px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;">
        <div>
          <strong style="color: #f87171; display: block; font-size: 0.95rem;">Login necessário para finalizar o pagamento</strong>
          <span style="color: #d1d5db; font-size: 0.84rem;">Você pode adicionar ao carrinho sem conta, mas precisa entrar para emitir seus ingressos.</span>
        </div>
        <button type="button" id="btn-ir-login" style="background: #d9232e; color: #fff; border: none; padding: 9px 18px; border-radius: 6px; font-weight: 700; cursor: pointer;">
          Entrar na Conta
        </button>
      </div>
    `;

    document.getElementById('btn-ir-login')?.addEventListener('click', salvarEstadoEIrParaLogin);
  }
}

function salvarEstadoEIrParaLogin() {
  sessionStorage.setItem('bigscreen_selecao', JSON.stringify({
    sessao,
    assentos,
    ingressosEscolhidos,
    quantidadesBomboniere: Array.from(quantidadesBomboniere.entries()),
    retornarParaPagamento: true
  }));
  window.location.href = '../auth/login.html';
}

/* =========================================
   3. RENDERIZAÇÃO DAS ETAPAS
   ========================================= */
function renderizarEtapaIngressos() {
  const container = document.getElementById('lista-ingressos-assentos');
  container.innerHTML = '';

  ingressosEscolhidos.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'ingresso-item-card';

    const optionsHtml = CATEGORIAS_INGRESSO.map(
      (cat) =>
        `<option value="${cat.id}" ${item.categoria === cat.id ? 'selected' : ''}>
          ${cat.nome} — ${formatarMoeda(cat.preco)}
        </option>`
    ).join('');

    const catAtual = CATEGORIAS_INGRESSO.find((c) => c.id === item.categoria) || CATEGORIAS_INGRESSO[0];

    card.innerHTML = `
      <div class="ingresso-item__assento">
        <span class="assento-badge">${item.numero_assento}</span>
        <div class="ingresso-item__info">
          <strong>Assento ${item.numero_assento}</strong>
          <span class="desc-cat">${catAtual.desc}</span>
        </div>
      </div>

      <div class="ingresso-item__controle">
        <select class="select-categoria" data-index="${idx}">
          ${optionsHtml}
        </select>
        <span class="ingresso-item__preco">${formatarMoeda(item.preco)}</span>
      </div>
    `;

    const selectEl = card.querySelector('.select-categoria');
    selectEl.addEventListener('change', (e) => {
      const novaCat = CATEGORIAS_INGRESSO.find((c) => c.id === e.target.value);
      ingressosEscolhidos[idx].categoria = novaCat.id;
      ingressosEscolhidos[idx].preco = novaCat.preco;

      card.querySelector('.desc-cat').textContent = novaCat.desc;
      card.querySelector('.ingresso-item__preco').textContent = formatarMoeda(novaCat.preco);
      atualizarResumo();
    });

    container.appendChild(card);
  });
}

function renderizarEtapaBomboniere() {
  const container = document.getElementById('lista-bomboniere');

  if (produtosBomboniere.length === 0) {
    container.innerHTML = '<p class="text-muted">Nenhum produto cadastrado na bomboniere no momento.</p>';
    return;
  }

  container.innerHTML = '';
  produtosBomboniere.forEach((prod) => {
    const qtdAtual = quantidadesBomboniere.get(prod.id_prod) || 0;
    const nomeLower = prod.nome.toLowerCase();
    const icone = nomeLower.includes('pipoca')
      ? '🍿'
      : nomeLower.includes('refri') || nomeLower.includes('suco') || nomeLower.includes('água')
      ? '🥤'
      : '🍫';

    const card = document.createElement('div');
    card.className = 'produto-card';
    card.innerHTML = `
      <div class="produto-card__topo">
        <div class="produto-card__icone">${icone}</div>
        <div>
          <h3 class="produto-card__nome">${prod.nome}</h3>
          <span class="produto-card__valor">${formatarMoeda(prod.valor)}</span>
        </div>
      </div>

      <div class="produto-card__contador">
        <button type="button" class="btn-qtd btn-menos">-</button>
        <span class="qtd-valor">${qtdAtual}</span>
        <button type="button" class="btn-qtd btn-mais">+</button>
      </div>
    `;

    const qtdSpan = card.querySelector('.qtd-valor');
    card.querySelector('.btn-menos').addEventListener('click', () => {
      const atual = quantidadesBomboniere.get(prod.id_prod) || 0;
      if (atual > 0) {
        quantidadesBomboniere.set(prod.id_prod, atual - 1);
        qtdSpan.textContent = String(atual - 1);
        atualizarResumo();
      }
    });

    card.querySelector('.btn-mais').addEventListener('click', () => {
      const atual = quantidadesBomboniere.get(prod.id_prod) || 0;
      quantidadesBomboniere.set(prod.id_prod, atual + 1);
      qtdSpan.textContent = String(atual + 1);
      atualizarResumo();
    });

    container.appendChild(card);
  });
}

/* =========================================
   4. RESUMO LATERAL & CÁLCULOS
   ========================================= */
function calcularTotais() {
  const subtotalIngressos = ingressosEscolhidos.reduce((acc, item) => acc + item.preco, 0);

  let subtotalBomboniere = 0;
  const itensBomboniere = [];

  quantidadesBomboniere.forEach((qtd, idProd) => {
    if (qtd > 0) {
      const prod = produtosBomboniere.find((p) => p.id_prod === idProd);
      if (prod) {
        const totalItem = prod.valor * qtd;
        subtotalBomboniere += totalItem;
        itensBomboniere.push({ ...prod, quantidade: qtd, totalItem });
      }
    }
  });

  return {
    subtotalIngressos,
    subtotalBomboniere,
    itensBomboniere,
    totalGeral: subtotalIngressos + subtotalBomboniere
  };
}

function atualizarResumo() {
  const { subtotalIngressos, subtotalBomboniere, itensBomboniere, totalGeral } = calcularTotais();

  const listaIngEl = document.getElementById('resumo-lista-ingressos');
  listaIngEl.innerHTML = ingressosEscolhidos
    .map(
      (i) => `
      <div class="resumo-subitem">
        <span>${i.numero_assento} (${i.categoria})</span>
        <strong>${formatarMoeda(i.preco)}</strong>
      </div>
    `
    )
    .join('');

  const blocoBombEl = document.getElementById('resumo-bloco-bomboniere');
  const listaBombEl = document.getElementById('resumo-lista-bomboniere');

  if (itensBomboniere.length > 0) {
    blocoBombEl.style.display = 'block';
    listaBombEl.innerHTML = itensBomboniere
      .map(
        (b) => `
        <div class="resumo-subitem">
          <span>${b.quantidade}x ${b.nome}</span>
          <strong>${formatarMoeda(b.totalItem)}</strong>
        </div>
      `
      )
      .join('');
  } else {
    blocoBombEl.style.display = 'none';
  }

  document.getElementById('resumo-subtotal-ingressos').textContent = formatarMoeda(subtotalIngressos);
  document.getElementById('resumo-subtotal-bomboniere').textContent = formatarMoeda(subtotalBomboniere);
  document.getElementById('resumo-total').textContent = formatarMoeda(totalGeral);
}

/* =========================================
   5. NAVEGAÇÃO ENTRE ETAPAS
   ========================================= */
function irParaEtapa(novaEtapa) {
  etapaAtual = novaEtapa;

  document.querySelectorAll('.etapa-painel').forEach((p, idx) => {
    p.classList.toggle('ativa', idx + 1 === etapaAtual);
  });

  document.querySelectorAll('.stepper__item').forEach((btn) => {
    const step = Number(btn.dataset.step);
    btn.classList.remove('ativo', 'concluido');
    if (step === etapaAtual) btn.classList.add('ativo');
    if (step < etapaAtual) btn.classList.add('concluido');
  });

  const btnProximo = document.getElementById('btn-proximo');

  if (etapaAtual === 1) {
    btnProximo.textContent = 'Continuar para Bomboniere';
  } else if (etapaAtual === 2) {
    btnProximo.textContent = 'Ir para Pagamento';
  } else {
    atualizarStatusLoginPagamento();
    const usuario = obterUsuarioLogado();
    btnProximo.textContent = usuario ? 'Finalizar Compra' : 'Fazer Login para Pagar';
  }
}

document.querySelectorAll('.stepper__item').forEach((btn) => {
  btn.addEventListener('click', () => irParaEtapa(Number(btn.dataset.step)));
});

document.getElementById('btn-voltar').addEventListener('click', () => {
  if (etapaAtual > 1) {
    irParaEtapa(etapaAtual - 1);
  } else {
    history.back();
  }
});

document.getElementById('btn-proximo').addEventListener('click', async () => {
  if (etapaAtual < 3) {
    irParaEtapa(etapaAtual + 1);
  } else {
    const usuario = obterUsuarioLogado();
    if (!usuario) {
      salvarEstadoEIrParaLogin();
      return;
    }
    await finalizarPedidoNoBanco(usuario);
  }
});

document.querySelectorAll('.forma-card').forEach((card) => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.forma-card').forEach((c) => c.classList.remove('selecionada'));
    card.classList.add('selecionada');
    card.querySelector('input').checked = true;
  });
});

/* =========================================
   6. ADICIONAR AO CARRINHO (SEM PRECISAR LOGAR)
   ========================================= */
document.getElementById('btn-add-carrinho').addEventListener('click', () => {
  const { itensBomboniere, totalGeral } = calcularTotais();
  const carrinhoAtual = JSON.parse(localStorage.getItem('bigscreen_carrinho') || '[]');

  carrinhoAtual.push({
    id_item_carrinho: Date.now(),
    filme: filmeAtual,
    cinema: cinemaAtual,
    sala: salaAtual,
    sessao,
    ingressos: ingressosEscolhidos,
    bomboniere: itensBomboniere,
    total: totalGeral
  });

  localStorage.setItem('bigscreen_carrinho', JSON.stringify(carrinhoAtual));
  sessionStorage.removeItem('bigscreen_selecao');

  alert('Pedido adicionado ao carrinho! Você pode visualizá-lo no ícone do carrinho no topo.');
  window.location.href = './filmes.html';
});

/* =========================================
   7. FINALIZAR PEDIDO (EXIGE USUÁRIO LOGADO)
   ========================================= */
async function finalizarPedidoNoBanco(usuario) {
  const formaPagamento = document.querySelector('input[name="forma_pagamento"]:checked').value;
  const { itensBomboniere, totalGeral } = calcularTotais();

  const btnProximo = document.getElementById('btn-proximo');
  btnProximo.disabled = true;
  btnProximo.textContent = 'Processando...';

  try {
    // Se o objeto logado só tiver email, busca o CPF do cliente no backend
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

    const agora = new Date();
    const nf = `NF-${agora.getFullYear()}-${Date.now()}`;
    const dataHoje = agora.toISOString().split('T')[0];
    const horaAgora = agora.toTimeString().slice(0, 8);

    // 1. POST /pagamento
    await postJson('/pagamento', {
      nf,
      data: dataHoje,
      hora: horaAgora,
      forma: formaPagamento
    });

    // 2. POST /pedido
    await postJson('/pedido', {
      valor: totalGeral,
      cpf_cliente: cpfCliente,
      nf_pagamento: nf
    });

    // 3. Recupera o id_compra recém-criado
    const pedidosRes = await apiGet(`/pedido?nf_pagamento=${encodeURIComponent(nf)}`);
    const pedidosLista = normalizarLista(pedidosRes, 'pedidos');
    const ultimoPedido = pedidosLista[pedidosLista.length - 1];
    const idCompra = Array.isArray(ultimoPedido)
      ? Number(ultimoPedido[0])
      : Number(ultimoPedido?.id_compra);

    if (!idCompra) {
      throw new Error('Não foi possível recuperar o id_compra do pedido criado.');
    }

    // 4. POST /ingresso
    await Promise.all(
      ingressosEscolhidos.map((ing) =>
        postJson('/ingresso', {
          preco: ing.preco,
          categoria: ing.categoria,
          id_compra: idCompra,
          dia: sessao.dia,
          horario: sessao.horario,
          id_sala: sessao.id_sala,
          numero_assento: ing.numero_assento
        })
      )
    );

    // 5. POST /pedido_produto
    if (itensBomboniere.length > 0) {
      await Promise.all(
        itensBomboniere.map((prod) =>
          postJson('/pedido_produto', {
            id_compra: idCompra,
            id_prod: prod.id_prod,
            quantidade: prod.quantidade
          })
        )
      );
    }

    sessionStorage.removeItem('bigscreen_selecao');
    alert('Compra realizada com sucesso! Seus ingressos já estão reservados.');
    window.location.href = './meus_pedidos.html';
  } catch (err) {
    console.error('Erro ao finalizar compra:', err);
    alert('Erro ao processar pedido. Verifique se sua conta possui cadastro de cliente ativo.');
    btnProximo.disabled = false;
    btnProximo.textContent = 'Finalizar Compra';
  }
}

inicializar();