import {
  listarClubes,
  listarMensalidades,
  mensalidadeDoClube,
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
    surface: 'card-light',
    btn: 'btn--primary',
    valor: 19.9,
    descricao: 'Para quem vai ao cinema de vez em quando e quer economizar.',
    vantagens: [
      'Desconto em ingressos 2D',
      'Cancele quando quiser',
      'Acesso ao app e ao histórico de pedidos',
    ],
  },
  {
    id: 'plus',
    cod: 2,
    tag: 'Favorito',
    nome: 'BIG PLUS',
    surface: 'card-featured',
    btn: 'btn--light',
    ribbon: 'Mais Popular',
    valor: 39.9,
    descricao: 'O equilíbrio perfeito entre ingressos e bomboniere.',
    vantagens: [
      'Tudo do BIG BASIC',
      'Desconto em ingressos 2D e 3D',
      'Combos da bomboniere com desconto',
      'Prioridade na escolha de assentos',
    ],
  },
  {
    id: 'vip',
    cod: 3,
    tag: 'Premium',
    nome: 'BIG VIP',
    surface: 'card-glass',
    btn: 'btn--gold',
    valor: 69.9,
    descricao: 'A experiência completa, do começo ao fim da sessão.',
    vantagens: [
      'Tudo do BIG PLUS',
      'Acesso às salas VIP',
      'Pré-estreias exclusivas',
      'Maior desconto em ingressos e combos',
    ],
  },
];

const formatar = (v) =>
  Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

async function carregarValores() {
  try {
    const [clubes, mensalidades] = await Promise.all([
      listarClubes(),
      listarMensalidades(),
    ]);

    PLANOS.forEach((plano) => {
      const clube = (clubes || []).find((c) =>
        String(c.tipo || '').toLowerCase().includes(plano.id)
      );
      if (!clube) return;
      plano.cod = clube.cod ?? plano.cod;

      const mensal = mensalidadeDoClube(mensalidades || [], clube.cod);
      if (mensal && mensal.valor != null) {
        plano.valor = Number(mensal.valor);
      }
    });
  } catch (erro) {
    console.warn('Backend indisponível; usando valores padrão dos planos.', erro);
  }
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
      <p class="plan__desc">${escaparHtml(p.descricao)}</p>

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

function irParaPlanoDoHash() {
  const id = location.hash.slice(1);
  const alvo = id && document.getElementById(id);

  document.querySelectorAll('.plan-switch__item').forEach((el) =>
    el.classList.toggle('plan-switch__item--active', el.getAttribute('href') === `#${id}`)
  );
  if (!alvo || !alvo.classList.contains('plan')) return;

  alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
  alvo.classList.add('plan--target');
  setTimeout(() => alvo.classList.remove('plan--target'), 3000);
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

export async function initClube() {
  const grid = document.getElementById('plans-grid');
  if (!grid) return;

  await carregarValores();
  grid.innerHTML = PLANOS.map(renderPlano).join('');

  renderizarVisaoAssinante(obterAssinaturaAtiva(), false);

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.plan__cta');
    if (btn) assinar(btn.dataset.plano);
  });

  window.addEventListener('hashchange', irParaPlanoDoHash);
  irParaPlanoDoHash();
}