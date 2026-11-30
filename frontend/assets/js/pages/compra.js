import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';
import { apiGet } from '../services/api.js';

const API_URL = 'http://localhost:8000';

const CATEGORIAS_INGRESSO = [
  { id: 'Inteira', nome: 'Inteira', preco: 40.00 },
  { id: 'Meia', nome: 'Meia Entrada', preco: 20.00 },
  { id: 'Clube Big Screen', nome: 'Clube Big Screen (30% OFF)', preco: 28.00 }
];

const paramsUrl = new URLSearchParams(window.location.search);
const origemCarrinhoParam = paramsUrl.get('origem') === 'carrinho';

if (!origemCarrinhoParam) {
  sessionStorage.removeItem('bigscreen_checkout_carrinho');
}

const checkoutCarrinho = origemCarrinhoParam
  ? JSON.parse(sessionStorage.getItem('bigscreen_checkout_carrinho') || 'null')
  : null;
const selecaoSalva = JSON.parse(sessionStorage.getItem('bigscreen_selecao') || 'null');

const veioDoCarrinho = Boolean(
  origemCarrinhoParam &&
  checkoutCarrinho &&
  Array.isArray(checkoutCarrinho.itens) &&
  checkoutCarrinho.itens.length > 0
);

if (
  !veioDoCarrinho &&
  !selecaoSalva?.apenasBomboniere &&
  (!selecaoSalva || !selecaoSalva.assentos || selecaoSalva.assentos.length === 0)
) {
  window.location.href = './filmes.html';
}

const temAssentos = Array.isArray(selecaoSalva?.assentos) && selecaoSalva.assentos.length > 0;
const temBomboniere = Array.isArray(selecaoSalva?.quantidadesBomboniere) && selecaoSalva.quantidadesBomboniere.length > 0;

if (!veioDoCarrinho && !selecaoSalva?.apenasBomboniere && !temAssentos && !temBomboniere) {
  window.location.href = './filmes.html';
}

// Estado unificado da compra
let etapaAtual = 1;
let filmesCache = [];
let cinemasCache = [];
let salasCache = [];
let produtosBomboniere = [];
let pedidosCheckout = [];
let indicesProdutosAvulsosCarrinho = [];
let clienteTemClube = false;
const quantidadesBomboniere = new Map();

/* =========================================
   CONTROLE DO MODAL ANIMADO (SEM CLIQUE)
   ========================================= */
function exibirFeedbackAnimado({ tipo = 'sucesso', titulo, subtitulo, duracao = 2200, aoFinalizar = null }) {
  const overlay = document.getElementById('bs-feedback-overlay');
  const iconWrap = document.getElementById('bs-feedback-icon');
  const titleEl = document.getElementById('bs-feedback-title');
  const subEl = document.getElementById('bs-feedback-sub');
  const barEl = document.getElementById('bs-feedback-bar');

  if (!overlay) {
    if (typeof aoFinalizar === 'function') aoFinalizar();
    return;
  }

  iconWrap.className = `bs-feedback-icon-wrap ${tipo}`;
  iconWrap.innerHTML =
    tipo === 'sucesso'
      ? `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
      : `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

  titleEl.textContent = titulo;
  subEl.textContent = subtitulo;

  barEl.className = 'bs-feedback-bar-fill';
  barEl.style.animationDuration = `${duracao}ms`;
  void barEl.offsetWidth;
  barEl.classList.add(tipo);

  overlay.classList.add('visivel');
  overlay.setAttribute('aria-hidden', 'false');

  setTimeout(() => {
    overlay.classList.remove('visivel');
    overlay.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      if (typeof aoFinalizar === 'function') aoFinalizar();
    }, 250);
  }, duracao);
}

function inicializarEstadoUnificado() {
  if (veioDoCarrinho) {
    const itensComSessao = checkoutCarrinho.itens.filter((item) => item.tipo !== 'produto' && item.sessao);
    const itensProdutosAvulsos = checkoutCarrinho.itens.filter((item) => item.tipo === 'produto');

    indicesProdutosAvulsosCarrinho = itensProdutosAvulsos.map((item) => item._indiceOriginalCarrinho);

    pedidosCheckout = itensComSessao.map((item) => ({
      sessao: item.sessao,
      filme: item.filme || null,
      cinema: item.cinema || null,
      sala: item.sala || null,
      _indiceOriginalCarrinho: item._indiceOriginalCarrinho,
      ingressos: (item.ingressos || []).map((ing) => {
        const catObj = CATEGORIAS_INGRESSO.find((c) => c.id === ing.categoria) || CATEGORIAS_INGRESSO[0];
        return {
          numero_assento: ing.numero_assento,
          categoria: catObj.id,
          preco: Number(catObj.preco)
        };
      })
    }));

    // Soma bomboniere que já estava atrelada a sessões
    itensComSessao.forEach((item) => {
      (item.bomboniere || []).forEach((b) => {
        const idProd = Number(b.id_prod);
        const qtdAtual = quantidadesBomboniere.get(idProd) || 0;
        quantidadesBomboniere.set(idProd, qtdAtual + Number(b.quantidade || 0));
      });
    });

    // Soma produtos avulsos vindos da aba Produtos
    itensProdutosAvulsos.forEach((prod) => {
      const idProd = Number(prod.id_prod);
      const qtdAtual = quantidadesBomboniere.get(idProd) || 0;
      quantidadesBomboniere.set(idProd, qtdAtual + Number(prod.quantidade || 1));
    });
  } else if (selecaoSalva?.apenasBomboniere) {
    pedidosCheckout = [];

    if (Array.isArray(selecaoSalva.quantidadesBomboniere)) {
      selecaoSalva.quantidadesBomboniere.forEach(([idProd, qtd]) => {
        quantidadesBomboniere.set(Number(idProd), Number(qtd));
      });
    }
  } else {
    const ingressosIniciais = selecaoSalva.ingressosEscolhidos
      ? selecaoSalva.ingressosEscolhidos.map((ing) => {
          const catObj = CATEGORIAS_INGRESSO.find((c) => c.id === ing.categoria) || CATEGORIAS_INGRESSO[0];
          return {
            numero_assento: ing.numero_assento,
            categoria: catObj.id,
            preco: Number(catObj.preco)
          };
        })
      : selecaoSalva.assentos.map((num) => ({
          numero_assento: num,
          categoria: 'Inteira',
          preco: 40.00
        }));

    pedidosCheckout = [
      {
        sessao: selecaoSalva.sessao,
        filme: null,
        cinema: null,
        sala: null,
        ingressos: ingressosIniciais
      }
    ];

    if (Array.isArray(selecaoSalva.quantidadesBomboniere)) {
      selecaoSalva.quantidadesBomboniere.forEach(([idProd, qtd]) => {
        quantidadesBomboniere.set(Number(idProd), Number(qtd));
      });
    }
  }
}

/* =========================================
   HELPERS DE USUÁRIO, CLUBE, FORMATAÇÃO E API
   ========================================= */
function obterUsuarioLogado() {
  const clienteAtendimento = JSON.parse(sessionStorage.getItem('bigscreen_cliente_atendimento') || 'null');
  if (clienteAtendimento && typeof clienteAtendimento === 'object') {
    return clienteAtendimento;
  }

  const chavesPossiveis = ['bigscreen_user', 'usuarioLogado', 'usuario', 'user', 'cliente'];
  for (const chave of chavesPossiveis) {
    const raw = localStorage.getItem(chave) || sessionStorage.getItem(chave);
    if (raw) {
      try {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') return obj;
      } catch {
        // ignora JSON inválido
      }
    }
  }
  return null;
}

function obterCategoriasDisponiveis() {
  if (clienteTemClube) {
    return CATEGORIAS_INGRESSO;
  }
  return CATEGORIAS_INGRESSO.filter((cat) => cat.id !== 'Clube Big Screen');
}

async function verificarAssinaturaClube(usuarioRaw) {
  let email = (usuarioRaw?.email || '').trim();

  // Fallback caso o objeto logado tenha apenas CPF (ex.: atendimento no balcão)
  if (!email && usuarioRaw) {
    try {
      const cpfResolvido = await resolverCpfClienteLogado(usuarioRaw);
      if (cpfResolvido) {
        const resClientes = await apiGet('/cliente').catch(() => []);
        const clientes = normalizarLista(resClientes, 'clientes').map((c) =>
          Array.isArray(c) ? { cpf: c[0], nome: c[1], email: c[2] } : c
        );
        const clienteEncontrado = clientes.find(
          (c) => String(c.cpf || '').trim() === cpfResolvido
        );
        email = (clienteEncontrado?.email || '').trim();
      }
    } catch {
      // ignora falha no fallback
    }
  }

  if (!email) {
    clienteTemClube = false;
    return false;
  }

  try {
    const res = await apiGet(`/meus_pedidos?email=${encodeURIComponent(email)}`);
    const assinatura = res?.assinatura;

    clienteTemClube = Boolean(
      assinatura &&
      String(assinatura.status_assinatura || '').toLowerCase() === 'ativo'
    );
  } catch {
    clienteTemClube = false;
  }

  return clienteTemClube;
}

async function resolverCpfClienteLogado(usuarioRaw) {
  const cpfInformado = String(
    usuarioRaw.cpf ||
    usuarioRaw.cpf_cliente ||
    usuarioRaw.pessoa?.cpf ||
    usuarioRaw.cliente?.cpf ||
    ''
  ).trim();

  const apenasNumeros = (v) => String(v || '').replace(/\D/g, '');
  const cpfLimpo = apenasNumeros(cpfInformado);

  const [resPessoas, resClientes] = await Promise.all([
    apiGet('/pessoa').catch(() => []),
    apiGet('/cliente').catch(() => [])
  ]);

  const clientes = normalizarLista(resClientes, 'clientes').map((c) =>
    Array.isArray(c) ? { cpf: c[0], nome: c[1], email: c[2] } : c
  );

  // 1. Procura pelo CPF (ignorando pontos e traço) para retornar o formato exato do banco
  if (cpfLimpo) {
    const matchPorCpf = clientes.find((c) => apenasNumeros(c.cpf) === cpfLimpo);
    if (matchPorCpf?.cpf) return String(matchPorCpf.cpf).trim();
    return cpfInformado;
  }

  // 2. Fallback por e-mail ou nome
  const pessoas = normalizarLista(resPessoas, 'pessoas').map((p) =>
    Array.isArray(p) ? { cpf: p[0], nome: p[1], email: p[2] } : p
  );

  const emailAlvo = (usuarioRaw.email || '').toLowerCase().trim();
  const nomeAlvo = (usuarioRaw.nome || '').toLowerCase().trim();

  const matchCliente = clientes.find(
    (c) =>
      (emailAlvo && String(c.email || '').toLowerCase().trim() === emailAlvo) ||
      (nomeAlvo && String(c.nome || '').toLowerCase().trim() === nomeAlvo)
  );
  if (matchCliente?.cpf) return String(matchCliente.cpf).trim();

  const matchPessoa = pessoas.find(
    (p) =>
      (emailAlvo && String(p.email || '').toLowerCase().trim() === emailAlvo) ||
      (nomeAlvo && String(p.nome || '').toLowerCase().trim() === nomeAlvo)
  );
  if (matchPessoa?.cpf) return String(matchPessoa.cpf).trim();

  return '';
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
  inicializarEstadoUnificado();

  const apenasBomboniere = pedidosCheckout.length === 0;
  const usuarioLogado = obterUsuarioLogado();

  // Obriga o login antes de exibir a seleção de tipos de ingresso
  if (!apenasBomboniere && !usuarioLogado) {
    if (veioDoCarrinho) {
      sessionStorage.setItem('bigscreen_redirect_after_login', '../cliente/compra.html?origem=carrinho');
    } else if (pedidosCheckout[0]) {
      sessionStorage.setItem(
        'bigscreen_selecao',
        JSON.stringify({
          sessao: pedidosCheckout[0].sessao,
          assentos: pedidosCheckout[0].ingressos.map((i) => i.numero_assento),
          ingressosEscolhidos: pedidosCheckout[0].ingressos,
          quantidadesBomboniere: Array.from(quantidadesBomboniere.entries())
        })
      );
      sessionStorage.setItem('bigscreen_redirect_after_login', '../cliente/compra.html');
    }
    window.location.href = '../auth/login.html';
    return;
  }

  if (usuarioLogado) {
    await verificarAssinaturaClube(usuarioLogado);
  }

  // Garante que nenhum ingresso fique com 'Clube Big Screen' se o cliente não tiver assinatura ativa
  if (!clienteTemClube) {
    pedidosCheckout.forEach((ped) => {
      ped.ingressos.forEach((ing) => {
        if (ing.categoria === 'Clube Big Screen') {
          ing.categoria = 'Inteira';
          ing.preco = 40.00;
        }
      });
    });
  }

  if (veioDoCarrinho) {
    const btnAddCarrinho = document.getElementById('btn-add-carrinho');
    if (btnAddCarrinho) btnAddCarrinho.style.display = 'none';
  }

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

    filmesCache = filmes;
    cinemasCache = cinemas;

    const salasRaw = normalizarLista(resSalas, 'salas');
    salasCache = salasRaw.map((s) =>
      Array.isArray(s)
        ? { id_sala: s[0], num_assentos: s[1], formato_exibicao: s[2], id_cinema: s[3] }
        : s
    );

    const prodsRaw = normalizarLista(resProdutos, 'produtos');
    produtosBomboniere = prodsRaw.map((p) =>
      Array.isArray(p)
        ? { id_prod: Number(p[0]), nome: p[1], valor: Number(p[2]) }
        : { id_prod: Number(p.id_prod ?? p.id_produto), nome: p.nome, valor: Number(p.valor) }
    );

    pedidosCheckout.forEach((ped) => {
      if (!ped.filme) {
        ped.filme = filmesCache.find((f) => Number(f.id_filme) === Number(ped.sessao.id_filme)) || null;
      }
      if (!ped.cinema) {
        ped.cinema = cinemasCache.find((c) => Number(c.id_cinema) === Number(ped.sessao.id_cinema)) || {};
      }
      if (!ped.sala) {
        ped.sala = salasCache.find((s) => Number(s.id_sala) === Number(ped.sessao.id_sala)) || {};
      }
    });

    preencherCabecalhoResumo();
    renderizarEtapaIngressos();
    renderizarEtapaBomboniere();
    atualizarResumo();

    if (apenasBomboniere || selecaoSalva?.retornarParaPagamento || checkoutCarrinho?.retornarParaPagamento) {
      irParaEtapa(3);
    }
  } catch (err) {
    console.error('Erro ao inicializar checkout:', err);
  }
}

function preencherCabecalhoResumo() {
  const primeiroPedido = pedidosCheckout[0];

  // Se o pedido for exclusivamente de produtos da Bomboniere (sem ingressos)
  if (!primeiroPedido) {
    const posterEl = document.getElementById('resumo-poster');
    if (posterEl) posterEl.src = '../../assets/img/icons/Popcorn.svg';

    const tituloEl = document.getElementById('resumo-titulo');
    if (tituloEl) tituloEl.textContent = 'Bomboniere Big Screen';

    const classifEl = document.getElementById('resumo-classificacao');
    if (classifEl) classifEl.textContent = 'Lanches';

    const audioEl = document.getElementById('resumo-audio');
    if (audioEl) audioEl.textContent = 'Retirada';

    const formatoEl = document.getElementById('resumo-formato');
    if (formatoEl) formatoEl.textContent = 'Combo';

    const localEl = document.getElementById('resumo-cinema-local');
    if (localEl) localEl.innerHTML = 'Compra Avulsa<br>Retirada no balcão';

    const salaEl = document.getElementById('resumo-sala');
    if (salaEl) salaEl.textContent = 'BOMBONIERE';

    const dataHoraEl = document.getElementById('resumo-data-hora');
    if (dataHoraEl) dataHoraEl.textContent = 'Pedido Imediato';
    return;
  }

  const filmeAtual = primeiroPedido.filme;
  const cinemaAtual = primeiroPedido.cinema;
  const salaAtual = primeiroPedido.sala;
  const sessaoAtual = primeiroPedido.sessao;

  const nomeCinema = cinemaAtual?.nome || 'Cinema';
  const formato = salaAtual?.formato_exibicao || '2D';
  const hora = (sessaoAtual?.horario || '').slice(0, 5);
  const [, mes, dia] = (sessaoAtual?.dia || '').split('-');
  const dataFmt = dia && mes ? `${dia}/${mes}` : sessaoAtual?.dia || '';

  if (filmeAtual) {
    document.getElementById('resumo-poster').src = filmeAtual.poster;
    document.getElementById('resumo-titulo').textContent =
      pedidosCheckout.length > 1
        ? `${filmeAtual.titulo} (+${pedidosCheckout.length - 1} sessão)`
        : filmeAtual.titulo;
    document.getElementById('resumo-classificacao').textContent = filmeAtual.classificacao || '--';
    document.getElementById('resumo-audio').textContent = filmeAtual.audio || '--';
  }

  document.getElementById('resumo-formato').textContent = formato;
  document.getElementById('resumo-cinema-local').innerHTML = `${nomeCinema}<br>${cinemaAtual?.localizacao || ''}`;
  document.getElementById('resumo-sala').textContent = `SALA ${sessaoAtual?.id_sala} - ${formato}`;
  document.getElementById('resumo-data-hora').textContent = `${dataFmt} ${hora}`;
}

/* =========================================
   2. STATUS DE LOGIN NA ETAPA DE PAGAMENTO
   ========================================= */
function atualizarStatusLoginPagamento() {
  const box = document.getElementById('box-status-login');
  if (!box) return;

  const usuario = obterUsuarioLogado();

  if (!usuario) {
    box.innerHTML = `
      <div style="background: #1b1d26; border: 1px solid #2a2d3a; border-radius: 8px; padding: 16px 18px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;">
        <div>
          <strong style="color: #f87171; display: block; font-size: 0.95rem;">Login necessário para finalizar o pagamento</strong>
          <span style="color: #d1d5db; font-size: 0.84rem;">Você pode adicionar ao carrinho sem conta, mas precisa entrar para concluir a compra.</span>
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
  if (veioDoCarrinho) {
    sessionStorage.setItem(
      'bigscreen_checkout_carrinho',
      JSON.stringify({
        ...checkoutCarrinho,
        retornarParaPagamento: true
      })
    );
    sessionStorage.setItem('bigscreen_redirect_after_login', '../cliente/compra.html?origem=carrinho');
  } else if (pedidosCheckout[0]) {
    sessionStorage.setItem(
      'bigscreen_selecao',
      JSON.stringify({
        sessao: pedidosCheckout[0].sessao,
        assentos: pedidosCheckout[0].ingressos.map((i) => i.numero_assento),
        ingressosEscolhidos: pedidosCheckout[0].ingressos,
        quantidadesBomboniere: Array.from(quantidadesBomboniere.entries()),
        retornarParaPagamento: true
      })
    );
    sessionStorage.setItem('bigscreen_redirect_after_login', '../cliente/compra.html');
  }
  window.location.href = '../auth/login.html';
}

/* =========================================
   3. ETAPA 1: SELEÇÃO DE TIPO DE INGRESSO (INTEIRA / MEIA / CLUBE)
   ========================================= */
function renderizarEtapaIngressos() {
  const container = document.getElementById('lista-ingressos-assentos');
  container.innerHTML = '';

  if (pedidosCheckout.length === 0) {
    container.innerHTML = `
      <p class="text-muted" style="padding: 1rem 0;">
        Nenhum ingresso selecionado neste pedido (compra exclusiva de bomboniere).
      </p>
    `;
    return;
  }

  const categoriasDisponiveis = obterCategoriasDisponiveis();

  pedidosCheckout.forEach((pedido, pedIdx) => {
    if (pedidosCheckout.length > 1) {
      const tituloSessao = document.createElement('div');
      tituloSessao.style.cssText =
        'font-size: 0.9rem; font-weight: 700; color: #f3f4f6; margin: 8px 0 4px; padding-bottom: 4px; border-bottom: 1px solid #262830;';
      tituloSessao.textContent = `${pedido.filme?.titulo || 'Sessão'} — Sala ${pedido.sessao?.id_sala} (${(pedido.sessao?.horario || '').slice(0, 5)})`;
      container.appendChild(tituloSessao);
    }

    pedido.ingressos.forEach((item, ingIdx) => {
      const card = document.createElement('div');
      card.className = 'ingresso-item-card';

      const optionsHtml = categoriasDisponiveis
        .map(
          (cat) =>
            `<option value="${cat.id}" ${item.categoria === cat.id ? 'selected' : ''}>
              ${cat.nome}
            </option>`
        )
        .join('');

      card.innerHTML = `
        <div class="ingresso-item__assento">
          <span class="assento-badge">${item.numero_assento}</span>
          <div class="ingresso-item__info">
          </div>
        </div>

        <div class="ingresso-item__controle">
          <select class="select-categoria" data-ped="${pedIdx}" data-ing="${ingIdx}">
            ${optionsHtml}
          </select>
          <span class="ingresso-item__preco">${formatarMoeda(item.preco)}</span>
        </div>
      `;

      const selectEl = card.querySelector('.select-categoria');
      selectEl.addEventListener('change', (e) => {
        const novaCat = categoriasDisponiveis.find((c) => c.id === e.target.value);
        if (!novaCat) return;
        pedidosCheckout[pedIdx].ingressos[ingIdx].categoria = novaCat.id;
        pedidosCheckout[pedIdx].ingressos[ingIdx].preco = Number(novaCat.preco);

        card.querySelector('.ingresso-item__preco').textContent = formatarMoeda(novaCat.preco);
        atualizarResumo();
      });

      container.appendChild(card);
    });
  });
}

/* =========================================
   4. ETAPA 2: BOMBONIERE
   ========================================= */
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
   5. CÁLCULO EXATO E RESUMO LATERAL
   ========================================= */
function calcularTotais() {
  let subtotalIngressos = 0;
  const todosIngressos = [];

  pedidosCheckout.forEach((ped) => {
    ped.ingressos.forEach((ing) => {
      const precoNum = Number(ing.preco || 0);
      subtotalIngressos += precoNum;
      todosIngressos.push({
        ...ing,
        preco: precoNum,
        filmeTitulo: ped.filme?.titulo || ''
      });
    });
  });

  let subtotalBomboniere = 0;
  const itensBomboniere = [];

  quantidadesBomboniere.forEach((qtd, idProd) => {
    if (qtd > 0) {
      const prod = produtosBomboniere.find((p) => Number(p.id_prod) === Number(idProd));
      if (prod) {
        const totalItem = Number(prod.valor) * Number(qtd);
        subtotalBomboniere += totalItem;
        itensBomboniere.push({ ...prod, quantidade: Number(qtd), totalItem });
      }
    }
  });

  return {
    subtotalIngressos,
    subtotalBomboniere,
    todosIngressos,
    itensBomboniere,
    totalGeral: subtotalIngressos + subtotalBomboniere
  };
}

function atualizarResumo() {
  const { subtotalIngressos, subtotalBomboniere, todosIngressos, itensBomboniere, totalGeral } =
    calcularTotais();

  const listaIngEl = document.getElementById('resumo-lista-ingressos');
  listaIngEl.innerHTML = todosIngressos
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
   6. NAVEGAÇÃO ENTRE ETAPAS
   ========================================= */
function irParaEtapa(novaEtapa) {
  etapaAtual = novaEtapa;

  document.querySelectorAll('.etapa-painel').forEach((p, idx) => {
    p.classList.toggle('ativa', idx + 1 === etapaAtual);
  });

  const btnProximo = document.getElementById('btn-proximo');

  if (etapaAtual === 1) {
    btnProximo.textContent = 'Continuar para Bomboniere';
  } else if (etapaAtual === 2) {
    btnProximo.textContent = 'Ir para Pagamento';
  } else {
    atualizarStatusLoginPagamento();
    const usuario = obterUsuarioLogado();
    btnProximo.textContent = usuario ? 'Confirmar e Pagar' : 'Fazer Login para Pagar';
  }
}

document.getElementById('btn-voltar').addEventListener('click', () => {
  if (etapaAtual > 1 && pedidosCheckout.length > 0) {
    irParaEtapa(etapaAtual - 1);
  } else if (veioDoCarrinho) {
    window.location.href = './carrinho.html';
  } else {
    history.back();
  }
});

document.getElementById('btn-proximo').addEventListener('click', async () => {
  if (etapaAtual < 3) {
    irParaEtapa(etapaAtual + 1);
    return;
  }

  const usuario = obterUsuarioLogado();
  if (!usuario) {
    salvarEstadoEIrParaLogin();
    return;
  }

  await finalizarPedidosNoBanco(usuario);
});

document.querySelectorAll('.forma-card').forEach((card) => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.forma-card').forEach((c) => c.classList.remove('selecionada'));
    card.classList.add('selecionada');
    card.querySelector('input').checked = true;
  });
});

/* =========================================
   7. ADICIONAR AO CARRINHO (SEM PRECISAR LOGAR)
   ========================================= */
document.getElementById('btn-add-carrinho')?.addEventListener('click', () => {
  const { subtotalIngressos, subtotalBomboniere, itensBomboniere } = calcularTotais();
  const carrinhoAtual = JSON.parse(localStorage.getItem('bigscreen_carrinho') || '[]');
  const ped = pedidosCheckout[0];

  carrinhoAtual.push({
    id_item_carrinho: Date.now(),
    filme: ped.filme,
    cinema: ped.cinema,
    sala: ped.sala,
    sessao: ped.sessao,
    ingressos: ped.ingressos,
    bomboniere: itensBomboniere,
    total: subtotalIngressos + subtotalBomboniere
  });

  localStorage.setItem('bigscreen_carrinho', JSON.stringify(carrinhoAtual));
  sessionStorage.removeItem('bigscreen_selecao');

  exibirFeedbackAnimado({
    tipo: 'sucesso',
    titulo: 'Adicionado ao carrinho!',
    subtitulo: 'Voltando para o catálogo de filmes...',
    duracao: 1600,
    aoFinalizar: () => {
      window.location.href = './filmes.html';
    }
  });
});

/* =========================================
   8. FINALIZAR PEDIDO VIA ROTA /finalizar_pagamento
   ========================================= */
async function finalizarPedidosNoBanco(usuarioRaw) {
  const formaPagamento =
    document.querySelector('input[name="forma_pagamento"]:checked')?.value || 'PIX';

  const btnProximo = document.getElementById('btn-proximo');
  btnProximo.disabled = true;
  btnProximo.textContent = 'Aprovando pagamento...';

  try {
    const cpfCliente = await resolverCpfClienteLogado(usuarioRaw);

    if (!cpfCliente) {
      throw new Error(
        `Não foi possível localizar o CPF do usuário "${usuarioRaw.nome || usuarioRaw.email}".`
      );
    }

    const { subtotalBomboniere, itensBomboniere } = calcularTotais();

    // Se houver pedidos com ingressos, mantém 100% o comportamento original
    if (pedidosCheckout.length > 0) {
      for (let i = 0; i < pedidosCheckout.length; i++) {
        const pedidoItem = pedidosCheckout[i];

        const valorIngressosDestePedido = pedidoItem.ingressos.reduce(
          (acc, ing) => acc + Number(ing.preco || 0),
          0
        );
        const valorBomboniereDestePedido = i === 0 ? subtotalBomboniere : 0;
        const valorTotalPedido = valorIngressosDestePedido + valorBomboniereDestePedido;

        const agora = new Date();
        const nf = String(Date.now()).slice(-7) + String(i + 1);
        const dataHoje = agora.toISOString().split('T')[0];
        const horaAgora = agora.toTimeString().slice(0, 8);

        await postJson('/finalizar_pagamento', {
          cpf_cliente: cpfCliente,
          valor_total: valorTotalPedido,
          pagamento: {
            nf,
            data: dataHoje,
            hora: horaAgora,
            forma: formaPagamento
          },
          ingressos: pedidoItem.ingressos.map((ing) => ({
            preco: Number(ing.preco),
            categoria: ing.categoria,
            dia: pedidoItem.sessao.dia,
            horario: pedidoItem.sessao.horario,
            id_sala: pedidoItem.sessao.id_sala,
            numero_assento: ing.numero_assento
          })),
          produtos:
            i === 0
              ? itensBomboniere.map((prod) => ({
                  id_prod: prod.id_prod,
                  quantidade: prod.quantidade
                }))
              : []
        });
      }
    } else if (itensBomboniere.length > 0) {
      // Caso o pedido seja exclusivamente de produtos (sem ingressos)
      const agora = new Date();
      const nf = String(Date.now()).slice(-7) + '1';
      const dataHoje = agora.toISOString().split('T')[0];
      const horaAgora = agora.toTimeString().slice(0, 8);

      await postJson('/finalizar_pagamento', {
        cpf_cliente: cpfCliente,
        valor_total: subtotalBomboniere,
        pagamento: {
          nf,
          data: dataHoje,
          hora: horaAgora,
          forma: formaPagamento
        },
        ingressos: [],
        produtos: itensBomboniere.map((prod) => ({
          id_prod: prod.id_prod,
          quantidade: prod.quantidade
        }))
      });
    }

    if (veioDoCarrinho) {
      const indicesComprados = new Set([
        ...pedidosCheckout.map((it) => it._indiceOriginalCarrinho),
        ...indicesProdutosAvulsosCarrinho
      ]);
      const carrinhoAtual = JSON.parse(localStorage.getItem('bigscreen_carrinho') || '[]');
      const carrinhoRestante = carrinhoAtual.filter((_, idx) => !indicesComprados.has(idx));
      localStorage.setItem('bigscreen_carrinho', JSON.stringify(carrinhoRestante));
      sessionStorage.removeItem('bigscreen_checkout_carrinho');
    } else {
      sessionStorage.removeItem('bigscreen_selecao');
    }

    // Limpa o cliente temporário do atendimento no balcão após finalizar a venda
    sessionStorage.removeItem('bigscreen_cliente_atendimento');

    exibirFeedbackAnimado({
      tipo: 'sucesso',
      titulo: 'Pagamento aprovado!',
      subtitulo:
        pedidosCheckout.length > 0
          ? 'Seus ingressos foram emitidos. Redirecionando para a página inicial...'
          : 'Seu pedido da bomboniere foi confirmado! Redirecionando...',
      duracao: 2200,
      aoFinalizar: () => {
        window.location.href = '../../index.html';
      }
    });
  } catch (err) {
    console.error('Erro detalhado ao finalizar compra:', err);
    exibirFeedbackAnimado({
      tipo: 'erro',
      titulo: 'Não foi possível concluir o pagamento',
      subtitulo: err.message || 'Ocorreu uma falha ao processar seu pedido. Tente novamente.',
      duracao: 3200,
      aoFinalizar: () => {
        btnProximo.disabled = false;
        btnProximo.textContent = 'Confirmar e Pagar';
      }
    });
  }
}

inicializar();