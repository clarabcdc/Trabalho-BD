import { apiGet } from '../services/api.js';

/* Planos (mesmos nomes/tags da home).
   Se o backend responder, o valor é substituído pela mensalidade do mês atual. */
const PLANOS = [
  {
    id: 'basic',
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

/* Busca o valor real no backend (/clube + /clube/mensalidade).
   Casa o plano pelo texto do campo "tipo" (ex.: "BIG PLUS" ou "plus"). */
async function carregarValores() {
  try {
    const hoje = new Date();
    const [clubes, mensalidades] = await Promise.all([
      apiGet('/clube'),
      apiGet(`/clube/mensalidade?mes=${hoje.getMonth() + 1}&ano=${hoje.getFullYear()}`),
    ]);

    PLANOS.forEach((plano) => {
      const clube = (clubes || []).find((c) =>
        String(c.tipo || '').toLowerCase().includes(plano.id)
      );
      if (!clube) return;
      const mensalidade = (mensalidades || []).find(
        (m) => String(m.cod_clube) === String(clube.cod)
      );
      if (mensalidade && mensalidade.valor != null) plano.valor = Number(mensalidade.valor);
      plano.cod = clube.cod; // guardado para a futura rota de adesão
    });
  } catch (erro) {
    console.warn('Backend indisponível; usando valores padrão dos planos.', erro);
  }
}

function renderPlano(p) {
  const [inteiro, centavos] = formatar(p.valor).split(',');
  return `
    <article class="plan ${p.surface} plan--${p.id}" id="plano-${p.id}">
      ${p.ribbon ? `<span class="plan__ribbon">${p.ribbon}</span>` : ''}
      <span class="plan__tag">${p.tag}</span>
      <h2 class="plan__name">${p.nome}</h2>

      <div class="plan__price">
        <span class="plan__currency">R$</span>
        <span class="plan__value">${inteiro}<small style="font-size:.45em">,${centavos}</small></span>
        <span class="plan__period">/mês</span>
      </div>
      <p class="plan__desc">${p.descricao}</p>

      <div class="plan__divider"></div>
      <ul class="plan__perks">
        ${p.vantagens.map((v) => `<li class="plan__perk">${v}</li>`).join('')}
      </ul>

      <button class="btn btn--uppercase plan__cta ${p.btn}" data-plano="${p.id}">
        Assinar ${p.nome}
      </button>
    </article>`;
}

/* Atalho: chega com #plano-plus na URL → rola até o card e destaca */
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
  const plano = PLANOS.find((p) => p.id === idPlano);
  const usuario = JSON.parse(localStorage.getItem('bigscreen_user'));
  const nota = document.getElementById('plans-note');

  if (!usuario) {
    localStorage.setItem('bigscreen_plano_escolhido', idPlano);
    window.location.href = '../auth/login.html';
    return;
  }

  // TODO: chamar a rota de adesão do backend quando ela existir (plano.cod)
  nota.hidden = false;
  nota.textContent = `Plano ${plano.nome} selecionado! Em breve a adesão será confirmada aqui.`;
}

export async function initClube() {
  const grid = document.getElementById('plans-grid');
  if (!grid) return;

/* Busca o valor real no backend. O backend devolve listas:
   clube = [cod, tipo]   mensalidade = [cod_clube, mes, ano, valor]
   Usa a mensalidade mais recente de cada clube. */
async function carregarValores() {
  try {
    const [clubes, mensalidades] = await Promise.all([
      apiGet('/clube'),
      apiGet('/clube/mensalidade'),
    ]);

    const lerClube = (c) => (Array.isArray(c) ? { cod: c[0], tipo: c[1] } : c);
    const lerMensal = (m) =>
      Array.isArray(m) ? { cod_clube: m[0], mes: m[1], ano: m[2], valor: m[3] } : m;

    const listaClubes = (clubes || []).map(lerClube);
    const listaMensais = (mensalidades || []).map(lerMensal);

    PLANOS.forEach((plano) => {
      const clube = listaClubes.find((c) =>
        String(c.tipo || '').toLowerCase().includes(plano.id)
      );
      if (!clube) return;
      plano.cod = clube.cod; // necessário para assinar

      const doClube = listaMensais
        .filter((m) => String(m.cod_clube) === String(clube.cod))
        .sort((a, b) => (b.ano - a.ano) || (b.mes - a.mes));
      if (doClube.length) plano.valor = Number(doClube[0].valor);
    });
  } catch (erro) {
    console.warn('Backend indisponível; usando valores padrão dos planos.', erro);
  }
}

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.plan__cta');
    if (btn) assinar(btn.dataset.plano);
  });

  window.addEventListener('hashchange', irParaPlanoDoHash);
  irParaPlanoDoHash();
}