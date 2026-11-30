import { apiGet } from '../services/api.js';

const usuarioRaw = localStorage.getItem('bigscreen_user');
const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;

if (!usuario || (usuario.tipo !== 'funcionario' && usuario.tipo !== 'gerente')) {
  window.location.href = '../auth/login.html';
} else {
  const primeiroNome = (usuario.nome || '').trim().split(/\s+/)[0] || 'Funcionário';

  document.getElementById('saudacao-funcionario').textContent = `Olá, ${primeiroNome}!`;
  document.getElementById('nome-cinema').textContent = usuario.nome_cinema || 'Unidade não informada';
  document.getElementById('endereco-cinema').textContent = usuario.localizacao_cinema || '';
  document.getElementById('funcao-funcionario').textContent = usuario.funcao || 'Funcionário';

  if (usuario.tipo === 'gerente') {
    const secaoGerencia = document.getElementById('modulos-gerencia');
    if (secaoGerencia) secaoGerencia.hidden = false;
  }

  iniciarFiltroFilmesCartaz(usuario);
}

const DIAS_SEMANA_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatarDataISO(dateObj) {
  const ano = dateObj.getFullYear();
  const mes = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dia = String(dateObj.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function formatarDataBR(dataStr) {
  if (!dataStr) return '--/--/----';
  const limpa = String(dataStr).split('T')[0];
  const [ano, mes, dia] = limpa.split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : limpa;
}

function formatarDiaSessaoPT(dataISO) {
  if (!dataISO) return '';
  const limpa = String(dataISO).trim().split('T')[0];
  const [ano, mes, dia] = limpa.split('-').map(Number);
  if (!ano || !mes || !dia) return limpa;

  const dataObj = new Date(ano, mes - 1, dia);
  const diaSemana = DIAS_SEMANA_PT[dataObj.getDay()];
  const diaFmt = String(dia).padStart(2, '0');
  const mesFmt = String(mes).padStart(2, '0');

  return `${diaSemana}, ${diaFmt}/${mesFmt}`;
}

function formatarListaDiasPT(diasRaw) {
  if (!diasRaw) return 'Sem dias informados';
  const lista = Array.isArray(diasRaw)
    ? diasRaw
    : String(diasRaw).split(',').filter(Boolean);

  return lista.map(formatarDiaSessaoPT).join(' · ');
}

function resolverPoster(poster) {
  if (!poster) return '../../assets/img/icons/Popcorn.svg';
  if (poster.startsWith('http') || poster.startsWith('/') || poster.startsWith('..')) {
    return poster;
  }
  return `../../assets/img/${poster}`;
}

function escaparHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function renderizarVendasPeriodo(containerEl, dadosVendas, dataInicio, dataFim) {
  if (!containerEl) return;

  const totalIngressos = Number(dadosVendas?.total_ingressos || 0);
  const faturamentoTotal = Number(dadosVendas?.faturamento_total || 0);
  const categorias = Array.isArray(dadosVendas?.por_categoria) ? dadosVendas.por_categoria : [];

  const categoriasHTML =
    categorias.length > 0
      ? categorias
          .map((item) => {
            const qtd = Number(item.quantidade || 0);
            const valor = Number(item.valor_total || 0);

            return `
              <div class="vendas-categoria-card">
                <span class="vendas-categoria-card__nome">${escaparHtml(item.categoria)} (${qtd})</span>
                <strong class="vendas-categoria-card__valor">${formatarMoeda(valor)}</strong>
              </div>
            `;
          })
          .join('')
      : `<p class="vendas-vazio">Nenhuma venda de ingresso registrada entre ${formatarDataBR(dataInicio)} e ${formatarDataBR(dataFim)}.</p>`;

  containerEl.innerHTML = `
    <div class="vendas-total-box">
      <span class="vendas-total-box__label">Vendas Totais no Período</span>
      <strong class="vendas-total-box__valor">${formatarMoeda(faturamentoTotal)}</strong>
      <span class="vendas-total-box__sub">
        ${totalIngressos} ${totalIngressos === 1 ? 'ingresso vendido' : 'ingressos vendidos'} no total
      </span>
    </div>

    <div class="vendas-categorias-wrap">
      <span class="vendas-categorias-titulo">Vendas por Tipo de Ingresso</span>
      <div class="vendas-categorias-grid">
        ${categoriasHTML}
      </div>
    </div>
  `;
}

async function abrirModalVendasFilme(user, filme, dataInicio, dataFim) {
  const modal = document.getElementById('modal-filme-vendas');
  const tituloEl = document.getElementById('modal-filme-titulo');
  const periodoEl = document.getElementById('modal-filme-periodo');
  const conteudoEl = document.getElementById('modal-filme-conteudo');

  if (!modal || !tituloEl || !periodoEl || !conteudoEl) return;

  if (!modal.dataset.eventosConfigurados) {
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-fechar-modal]')) {
        modal.hidden = true;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) {
        modal.hidden = true;
      }
    });

    modal.dataset.eventosConfigurados = 'true';
  }

  tituloEl.textContent = filme.titulo || 'Detalhes do Filme';
  periodoEl.textContent = `Período: ${formatarDataBR(dataInicio)} a ${formatarDataBR(dataFim)}`;
  conteudoEl.innerHTML = '<p class="vendas-vazio">Buscando ingressos vendidos...</p>';
  modal.hidden = false;

  try {
    const params = new URLSearchParams({
      id_cinema: user.id_cinema,
      id_filme: filme.id_filme,
      data_inicio: dataInicio,
      data_fim: dataFim,
    });

    const dados = await apiGet(`/dashboard/vendas-filme?${params.toString()}`);
    const totalIngressos = Number(dados?.total_ingressos || 0);
    const faturamentoTotal = Number(dados?.faturamento_total || 0);
    const categorias = Array.isArray(dados?.por_categoria) ? dados.por_categoria : [];

    if (categorias.length === 0) {
      conteudoEl.innerHTML = `
        <p class="vendas-vazio">
          Nenhum ingresso vendido para este filme entre ${formatarDataBR(dataInicio)} e ${formatarDataBR(dataFim)}.
        </p>
      `;
      return;
    }

    const listaHTML = categorias
      .map((item) => {
        const qtd = Number(item.quantidade || 0);
        const valor = Number(item.valor_total || 0);
        return `
          <div class="modal-tipo-item">
            <div>
              <strong class="modal-tipo-item__nome">${escaparHtml(item.categoria)}</strong>
              <span class="modal-tipo-item__valor">${formatarMoeda(valor)}</span>
            </div>
            <span class="modal-tipo-item__qtd">
              ${qtd} ${qtd === 1 ? 'ingresso' : 'ingressos'}
            </span>
          </div>
        `;
      })
      .join('');

    conteudoEl.innerHTML = `
      <div class="modal-resumo-topo">
        <div>
          <span class="modal-resumo-topo__label">Total de ingressos</span>
          <strong class="modal-resumo-topo__numero">${totalIngressos}</strong>
        </div>
        <div>
          <span class="modal-resumo-topo__label">Arrecadação no período</span>
          <strong class="modal-resumo-topo__receita">${formatarMoeda(faturamentoTotal)}</strong>
        </div>
      </div>

      <span class="vendas-categorias-titulo">Quantidade por tipo de ingresso</span>
      <div class="modal-tipos-lista">
        ${listaHTML}
      </div>
    `;
  } catch (erro) {
    console.error('Erro ao buscar vendas do filme:', erro);
    conteudoEl.innerHTML = '<p class="vendas-vazio">Não foi possível carregar os ingressos deste filme.</p>';
  }
}


const CARD_POR_CLUBE = { basic: 'card-light', plus: 'card-featured', vip: 'card-glass' };
async function carregarResumoAssinaturas() {
  const assinaturas = await apiGet('/cliente/assinatura');
  const por_clube = {};

  assinaturas
    .filter((a) => a.status_assinatura === 'Ativo')
    .forEach((a) => {
      por_clube[a.plano] = (por_clube[a.plano] || 0) + 1;
    });

  const niveis = Object.keys(CARD_POR_CLUBE);
  document.getElementById('resumo-assinaturas').innerHTML = Object.entries(por_clube)
    .map(([plano, ativos]) => {
      const nome = plano.toLowerCase();
      const chave = niveis.find((k) => nome.includes(k)) || 'basic';
      return { plano, ativos, chave };
    })


    .sort((a, b) => niveis.indexOf(a.chave) - niveis.indexOf(b.chave))
    .map((item) => `
      <article class="plan ${CARD_POR_CLUBE[item.chave]} plan--${item.chave}">
        <h2 class="plan__name">${escaparHtml(item.plano)}</h2>
        <div class="plan__price">
          <span class="plan__value">${item.ativos}</span>
          <span class="plan__period">${item.ativos === 1 ? 'assinante' : 'assinantes'}</span>
        </div>
      </article>
    `)
    .join('');
}

function iniciarFiltroFilmesCartaz(user) {
  const form = document.getElementById('form-filtro-cartaz');
  const inputInicio = document.getElementById('data-inicio');
  const inputFim = document.getElementById('data-fim');
  const vendasEl = document.getElementById('resumo-vendas-periodo');
  const statusEl = document.getElementById('cartaz-status');
  const gridEl = document.getElementById('lista-filmes-cartaz');

  const inicioPadrao = new Date(2026, 10, 28); 
  const fimPadrao = new Date(2026, 10, 28);
  fimPadrao.setDate(fimPadrao.getDate() + 7); 

  inputInicio.value = formatarDataISO(inicioPadrao);
  inputFim.value = formatarDataISO(fimPadrao);

  async function carregarDadosPeriodo() {
    const dataInicio = inputInicio.value;
    const dataFim = inputFim.value;

    if (!user.id_cinema) {
      statusEl.textContent = 'Nenhuma filial vinculada a este funcionário.';
      return;
    }

    if (dataInicio > dataFim) {
      statusEl.textContent = 'A data de início deve ser anterior ou igual à data de fim.';
      gridEl.innerHTML = '';
      if (vendasEl) vendasEl.innerHTML = '';
      return;
    }

    statusEl.textContent = 'Consultando dados da unidade...';
    gridEl.innerHTML = '';
    if (vendasEl) {
      vendasEl.innerHTML = '<p class="vendas-vazio">Carregando resumo de vendas...</p>';
    }

    const params = new URLSearchParams({
      id_cinema: user.id_cinema,
      data_inicio: dataInicio,
      data_fim: dataFim,
    });

    const [resVendas, resFilmes] = await Promise.allSettled([
      apiGet(`/dashboard/vendas-periodo?${params.toString()}`),
      apiGet(`/dashboard/filmes-cartaz?${params.toString()}`),
    ]);

    if (resVendas.status === 'fulfilled') {
      renderizarVendasPeriodo(vendasEl, resVendas.value, dataInicio, dataFim);
    } else {
      console.error('Erro ao buscar vendas no período:', resVendas.reason);
      if (vendasEl) {
        vendasEl.innerHTML = '<p class="vendas-vazio">Não foi possível carregar o resumo de vendas.</p>';
      }
    }

    if (resFilmes.status === 'fulfilled') {
      const filmes = Array.isArray(resFilmes.value) ? resFilmes.value : [];

      if (filmes.length === 0) {
        statusEl.textContent = `Nenhum filme com sessões na unidade ${user.nome_cinema || ''} entre ${formatarDataBR(dataInicio)} e ${formatarDataBR(dataFim)}.`;
        return;
      }

      statusEl.textContent = `${filmes.length} ${filmes.length === 1 ? 'filme encontrado' : 'filmes encontrados'}.`;

      gridEl.innerHTML = filmes
        .map((f) => {
          const legendaTxt = f.legenda ? ` · Leg: ${escaparHtml(f.legenda)}` : '';
          const diasFormatados = formatarListaDiasPT(f.dias_sessoes);

          return `
            <article class="cartaz-card cartaz-card--clicavel" data-id-filme="${f.id_filme}" role="button" tabindex="0">
              <img
                src="${escaparHtml(resolverPoster(f.poster))}"
                alt="Pôster de ${escaparHtml(f.titulo)}"
                class="cartaz-card__poster"
                onerror="this.src='../../assets/img/icons/Popcorn.svg'"
              />
              <div class="cartaz-card__corpo">
                <div>
                  <div class="cartaz-card__badges">
                    <span class="cartaz-badge">${escaparHtml(f.classificacao || 'Livre')}</span>
                    <span class="cartaz-badge cartaz-badge--formato">${escaparHtml(f.formatos || '2D')}</span>
                  </div>

                  <h3 class="cartaz-card__titulo">${escaparHtml(f.titulo)}</h3>
                  <p class="cartaz-card__meta">${escaparHtml(f.genero)} · ${escaparHtml(f.duracao)}</p>
                  <p class="cartaz-card__meta">Áudio: ${escaparHtml(f.audio)}${legendaTxt}</p>
                </div>

                <div class="cartaz-card__rodape">
                  <span class="cartaz-card__dias-label">Dias com sessão:</span>
                  <strong class="cartaz-card__dias-lista">${escaparHtml(diasFormatados)}</strong>
                </div>
              </div>
            </article>
          `;
        })

        .join('');

        gridEl.querySelectorAll('.cartaz-card--clicavel').forEach((cardEl) => {
        const abrir = () => {
          const idFilme = Number(cardEl.dataset.idFilme);
          const filmeSelecionado = filmes.find((item) => Number(item.id_filme) === idFilme);
          if (filmeSelecionado) {
            abrirModalVendasFilme(user, filmeSelecionado, dataInicio, dataFim);
          }
        };

        cardEl.addEventListener('click', abrir);
        cardEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrir();
          }
        });
      });
    } else {
      console.error('Erro ao buscar filmes em cartaz:', resFilmes.reason);
      statusEl.textContent = 'Não foi possível carregar os filmes em cartaz da filial.';
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    carregarDadosPeriodo();
  });

  carregarDadosPeriodo();
  carregarResumoAssinaturas();
}