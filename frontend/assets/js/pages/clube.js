import {
  listarClubes,
  listarMensalidades,
  formatarPreco,
  escaparHtml,
  cancelarAssinatura,
} from '../services/clubeService.js';
import {
  obterClienteLogado,
  salvarPlanoPendente,
  definirRetornoAssinatura,
  obterAssinaturaAtiva,
  limparAssinaturaAtiva,
} from '../services/clubeFluxo.js';

const PLANOS = [
  {
    id: 'basic',
    cod: 1,
    tag: 'Essencial',
    nome: 'BIG BASIC',
    descricao: 'Ideal para quem curte sessões regulares e vantagens essenciais.',
    surface: 'card-light',
    btn: 'btn--primary',
    valor: 19.9,
    vantagens: [
      'Desconto em ingressos 2D e 3D',
      'Combos da bomboniere com desconto',
    ],
  },
  {
    id: 'plus',
    cod: 2,
    tag: 'Favorito',
    nome: 'BIG PLUS',
    descricao: 'Mais benefícios no dia a dia com ingressos e combos inclusos.',
    surface: 'card-featured',
    btn: 'btn--light',
    ribbon: 'Mais Popular',
    valor: 39.9,
    vantagens: [
      'Tudo do BIG BASIC',
      'Desconto em ingressos 2D e 3D',
      'Ganhe um combo GRATUITO no seu aniversário',
      'Ganhe um ingresso GRATUITO por mês',
    ],
  },
  {
    id: 'vip',
    cod: 3,
    tag: 'Premium',
    nome: 'BIG VIP',
    descricao: 'Experiência completa com acesso antecipado e máximos descontos.',
    surface: 'card-glass',
    btn: 'btn--gold',
    valor: 69.9,
    vantagens: [
      'Tudo do BIG PLUS',
      'Pré-estreias exclusivas',
      'Maior desconto em ingressos e combos',
    ],
  },
];

const formatar = (v) =>
  Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function extrairValorMensalidade(mensalidades, clube) {
  if (!Array.isArray(mensalidades) || mensalidades.length === 0) return null;

  const codAlvo = Number(clube?.cod ?? clube?.cod_clube);

  const normalizadas = mensalidades
    .map((m) => {
      if (Array.isArray(m)) {
        return {
          cod_clube: Number(m[0]),
          mes: Number(m[1]),
          ano: Number(m[2]),
          valor: Number(m[3]),
        };
      }
      return {
        cod_clube: Number(m.cod_clube ?? m.cod),
        mes: Number(m.mes),
        ano: Number(m.ano),
        valor: Number(m.valor),
      };
    })
    .filter((m) => m.cod_clube === codAlvo && !Number.isNaN(m.valor));

  if (normalizadas.length === 0) return null;

  normalizadas.sort((a, b) => (b.ano - a.ano) || (b.mes - a.mes));
  return normalizadas[0].valor;
}

async function carregarValores() {
  const [clubesRes, mensalidadesRes] = await Promise.all([
    listarClubes(),
    listarMensalidades(),
  ]);

  const clubes = Array.isArray(clubesRes) ? clubesRes : (clubesRes?.clubes || []);
  const mensalidades = Array.isArray(mensalidadesRes)
    ? mensalidadesRes
    : (mensalidadesRes?.mensalidades || []);

  const clubesNorm = clubes.map((c) =>
    Array.isArray(c)
      ? { cod: Number(c[0]), tipo: String(c[1] || '') }
      : { cod: Number(c.cod ?? c.cod_clube), tipo: String(c.tipo || '') }
  );

  PLANOS.forEach((plano, idx) => {
    const tipoPlano = plano.nome.toLowerCase();
    const clubeEncontrado =
      clubesNorm.find((c) => c.tipo.toLowerCase().includes(plano.id)) ||
      clubesNorm.find((c) => c.tipo.toLowerCase().includes(tipoPlano)) ||
      clubesNorm.find((c) => c.cod === Number(plano.cod)) ||
      clubesNorm[idx];

    if (!clubeEncontrado) return;

    plano.cod = clubeEncontrado.cod;
    if (clubeEncontrado.tipo) {
      plano.nome = clubeEncontrado.tipo;
    }

    const valorBanco = extrairValorMensalidade(mensalidades, clubeEncontrado);
    if (valorBanco !== null) {
      plano.valor = valorBanco;
    }
  });
}

function renderPlano(p) {
  const [inteiro, centavos] = formatar(p.valor).split(',');
  return `
    <article class="plan ${p.surface} plan--${p.id}" id="plano-${p.id}">
      ${p.ribbon ? `<span class="plan__ribbon">${escaparHtml(p.ribbon)}</span>` : ''}
      <span class="plan__tag">${escaparHtml(p.tag)}</span>
      <h2 class="plan__name">${escaparHtml(p.nome)}</h2>

      <div class="plan__price">
        <span class="plan__currency">R$</span>
        <span class="plan__value">${inteiro}<small style="font-size:.45em">,${centavos}</small></span>
        <span class="plan__period">/mês</span>
      </div>
      <p class="plan__desc">${escaparHtml(p.descricao || '')}</p>

      <div class="plan__divider"></div>
      <ul class="plan__perks">
        ${p.vantagens.map((v) => `<li class="plan__perk">${escaparHtml(v)}</li>`).join('')}
      </ul>

      <button type="button" class="btn btn--uppercase plan__cta ${p.btn}" data-plano="${p.id}">
        Assinar ${escaparHtml(p.nome)}
      </button>
    </article>`;
}

function renderizarVisaoAssinante(assinatura, mostrarPlanos = false) {
  const painel = document.getElementById('assinante-painel');
  const grid = document.getElementById('plans-grid');
  if (!painel || !grid) return;

  if (!assinatura || mostrarPlanos) {
    painel.hidden = true;
    grid.hidden = false;
    return;
  }

  const planoBase = PLANOS.find((p) => p.id === assinatura.id || p.nome === assinatura.nome) || {};
  const isVip =
    assinatura.id === 'vip' || String(assinatura.nome || '').toUpperCase().includes('VIP');
  const vantagens =
    Array.isArray(assinatura.vantagens) && assinatura.vantagens.length
      ? assinatura.vantagens
      : (planoBase.vantagens || []);

  painel.hidden = false;
  grid.hidden = true;

  painel.innerHTML = `
    <div class="assinante-card ${isVip ? 'assinante-card--vip' : ''}">
      <div class="assinante-card__topo">
        <div>
          <span class="assinante-status">✓ Assinatura ${escaparHtml(assinatura.status || 'Ativa')}</span>
          <h2 class="assinante-card__titulo">${escaparHtml(assinatura.nome)}</h2>
        </div>
        <button type="button" class="btn btn--outline btn--sm" id="btn-alternar-planos">
          Ver / Trocar Planos
        </button>
      </div>

      <div class="assinante-card__detalhes">
        <div class="assinante-dado">
          <span class="assinante-dado__rotulo">Titular</span>
          <span class="assinante-dado__valor">${escaparHtml(assinatura.titular || 'Cliente')}</span>
        </div>
        <div class="assinante-dado">
          <span class="assinante-dado__rotulo">Data de Ativação</span>
          <span class="assinante-dado__valor">${escaparHtml(assinatura.dataAssinatura || '-')}</span>
        </div>
        <div class="assinante-dado">
          <span class="assinante-dado__rotulo">Mensalidade</span>
          <span class="assinante-dado__valor">${formatarPreco(assinatura.valor)}/mês</span>
        </div>
        <div class="assinante-dado">
          <span class="assinante-dado__rotulo">Pagamento</span>
          <span class="assinante-dado__valor">${escaparHtml(assinatura.formaPagamento || '-')}</span>
        </div>
      </div>

      <div>
        <span class="assinante-dado__rotulo">Benefícios ativos</span>
        <ul class="plan__perks" style="margin-top: 0.75rem; margin-bottom: 0;">
          ${vantagens.map((v) => `<li class="plan__perk">${escaparHtml(v)}</li>`).join('')}
        </ul>
      </div>

      <div class="assinante-card__acoes">
        <a href="./filmes.html" class="btn btn--primary btn--sm">Explorar Filmes</a>
        <button type="button" class="btn btn--outline btn--sm" id="btn-cancelar-assinatura">
          Cancelar Assinatura
        </button>
      </div>
    </div>
  `;

  document.getElementById('btn-alternar-planos')?.addEventListener('click', () => {
    renderizarVisaoAssinante(assinatura, true);
  });

  document.getElementById('btn-cancelar-assinatura')?.addEventListener('click', async () => {
    const cliente = obterClienteLogado();
    const cpf = cliente?.cpf ?? cliente?.cpf_cliente ?? assinatura.cpf ?? null;
    try {
      if (cpf) {
        await cancelarAssinatura(cpf).catch(() => null);
      }
    } finally {
      limparAssinaturaAtiva();
      renderizarVisaoAssinante(null, false);
    }
  });
}

function assinar(idPlano) {
  const userAtual = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');
  if (
    userAtual &&
    (userAtual.tipo === 'funcionario' || userAtual.tipo === 'gerente' || userAtual.funcao)
  ) {
    window.location.href = '../funcionario/dashboard.html';
    return;
  }

  const plano = PLANOS.find((p) => p.id === idPlano);
  if (!plano) return;

  salvarPlanoPendente(plano);
  definirRetornoAssinatura(`../cliente/assinar_clube.html?plano=${idPlano}`);

  const usuario = obterClienteLogado();
  if (!usuario) {
    window.location.href = '../auth/cadastro.html?fluxo=assinatura';
    return;
  }

  window.location.href = `./assinar_clube.html?plano=${idPlano}`;
}

function irParaPlanoDoHash() {
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return;
  const alvo = document.querySelector(hash);
  if (alvo) {
    alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

export async function initClube() {
  const grid = document.getElementById('plans-grid');
  if (!grid) return;

  try {
    await carregarValores();
  } catch (erro) {
    console.error('Erro ao carregar valores dos clubes no banco:', erro);
  }

  grid.innerHTML = PLANOS.map(renderPlano).join('');

  renderizarVisaoAssinante(obterAssinaturaAtiva(), false);

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.plan__cta');
    if (btn) assinar(btn.dataset.plano);
  });

  window.addEventListener('hashchange', irParaPlanoDoHash);
  irParaPlanoDoHash();
}
