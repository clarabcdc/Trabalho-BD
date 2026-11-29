import { listarFilmes } from '../services/filmesService.js';
import { apiGet } from '../services/api.js';

function normalizarFilmeEmAlta(item) {
  if (!item) return null;
  if (Array.isArray(item)) {
    return {
      id_filme: item[0],
      titulo: item[1],
      ano: item[2],
      classificacao: item[3],
      duracao: item[4],
      genero: item[5],
      sinopse: item[6],
      poster: item[7],
      total_ingressos: Number(item[8] ?? 0)
    };
  }
  return {
    ...item,
    total_ingressos: Number(item.total_ingressos ?? 0)
  };
}

export async function initHome() {
  const slideContent = document.getElementById('hero-slide-content');
  const dotsContainer = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const trendingGrid = document.getElementById('trending-grid');

  let filmes = [];

  try {
    filmes = await listarFilmes();
  } catch (erro) {
    console.error('Falha ao carregar filmes do banco:', erro);
    if (trendingGrid) {
      trendingGrid.innerHTML = `<p class="text-muted">Não foi possível conectar ao servidor para carregar os filmes.</p>`;
    }
    return;
  }

  if (!Array.isArray(filmes) || filmes.length === 0) return;

  // Seleciona os 3 primeiros filmes do banco para o carrossel
  const destaques = filmes.slice(0, 3);
  let slideAtual = 0;

  function renderSlide(index) {
    const filme = destaques[index];
    if (!filme || !slideContent) return;

    slideContent.innerHTML = `
      <div class="hero-slide__info">
        <h1 class="hero-slide__title">${filme.titulo}</h1>
        <div class="hero-slide__meta">
          <span>${filme.ano}</span>
          <span>|</span>
          <span>${filme.classificacao}</span>
        </div>
        <p class="hero-slide__details">${filme.duracao} &nbsp; ${filme.genero}</p>
        <a href="./pages/cliente/filme_detalhes.html?id=${filme.id_filme}" class="btn btn--primary">
          Ver sessões
        </a>
      </div>
      <img src="${filme.poster}" alt="Pôster de ${filme.titulo}" class="hero-slide__poster" />
    `;

    if (dotsContainer) {
      dotsContainer.innerHTML = destaques
        .map(
          (_, i) => `
          <button
            class="carousel-dot ${i === index ? 'carousel-dot--active' : ''}"
            data-index="${i}"
            aria-label="Ir para slide ${i + 1}"
          ></button>
        `
        )
        .join('');

      dotsContainer.querySelectorAll('.carousel-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          slideAtual = Number(dot.dataset.index);
          renderSlide(slideAtual);
        });
      });
    }
  }

  renderSlide(slideAtual);

  if (prevBtn && nextBtn && destaques.length > 0) {
    prevBtn.addEventListener('click', () => {
      slideAtual = (slideAtual - 1 + destaques.length) % destaques.length;
      renderSlide(slideAtual);
    });

    nextBtn.addEventListener('click', () => {
      slideAtual = (slideAtual + 1) % destaques.length;
      renderSlide(slideAtual);
    });

    setInterval(() => {
      slideAtual = (slideAtual + 1) % destaques.length;
      renderSlide(slideAtual);
    }, 6000);
  }

  // =========================================================
  // SEÇÃO EM ALTA • TOP 10
  // =========================================================
  const listaEmAlta = document.getElementById('em-alta-lista');
  const prevEmAltaBtn = document.getElementById('btn-prev-em-alta');
  const nextEmAltaBtn = document.getElementById('btn-next-em-alta');

  function formatarClassificacaoClasse(classificacao) {
    const valor = String(classificacao || '').toLowerCase();
    if (valor.includes('livre') || valor === 'l') return 'badge-rating--livre';
    if (valor.includes('10')) return 'badge-rating--10';
    if (valor.includes('12')) return 'badge-rating--12';
    if (valor.includes('14')) return 'badge-rating--14';
    if (valor.includes('16')) return 'badge-rating--16';
    if (valor.includes('18')) return 'badge-rating--18';
    return '';
  }

  function renderizarEmAlta(listaFilmes) {
    if (!listaEmAlta) return;

    const top10 = (Array.isArray(listaFilmes) ? listaFilmes : [])
      .map(normalizarFilmeEmAlta)
      .filter(Boolean)
      .slice(0, 10);

    if (top10.length === 0) {
      listaEmAlta.innerHTML = `<p class="text-muted">Nenhum filme em alta no momento.</p>`;
      return;
    }

    listaEmAlta.innerHTML = top10
      .map((filme, index) => {
        const posicao = index + 1;
        const vendas = Number(filme.total_ingressos || 0);
        const classeRating = formatarClassificacaoClasse(filme.classificacao);

        return `
          <a href="./pages/cliente/filme_detalhes.html?id=${filme.id_filme}" class="top10-card" aria-label="Top ${posicao}: ${filme.titulo}">
            <span class="top10-card__rank" aria-hidden="true">${posicao}</span>

            <div class="top10-card__poster-box">
              <img src="${filme.poster}" alt="${filme.titulo}" class="top10-card__poster" loading="lazy" />
              ${
                filme.classificacao
                  ? `<span class="badge-rating ${classeRating}">${filme.classificacao}</span>`
                  : ''
              }
            </div>

            <div class="top10-card__info">
              <h3 class="top10-card__title">${filme.titulo}</h3>
              <span class="top10-card__meta">
                ${vendas > 0 ? `${vendas} ingresso${vendas > 1 ? 's' : ''} vendido${vendas > 1 ? 's' : ''}` : filme.genero || ''}
              </span>
            </div>
          </a>
        `;
      })
      .join('');
  }

  async function carregarEmAlta() {
    try {
      let dadosEmAlta = await apiGet('/filmes/em-alta').catch(() => null);

      if (!Array.isArray(dadosEmAlta) || dadosEmAlta.length === 0) {
        dadosEmAlta = filmes;
      }

      renderizarEmAlta(dadosEmAlta);
    } catch (erro) {
      console.error('Erro ao carregar Top 10 Em alta:', erro);
      renderizarEmAlta(filmes);
    }
  }

  prevEmAltaBtn?.addEventListener('click', () => {
    listaEmAlta?.scrollBy({ left: -640, behavior: 'smooth' });
  });

  nextEmAltaBtn?.addEventListener('click', () => {
    listaEmAlta?.scrollBy({ left: 640, behavior: 'smooth' });
  });

  carregarEmAlta();
}
