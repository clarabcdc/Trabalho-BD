import { listarFilmes } from '../services/filmesService.js';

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

  if (filmes.length === 0) return;

  // Seleciona os 3 primeiros filmes do banco para o carrossel (ex: IDs 1, 2 e 3)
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

  // Exibe os filmes do banco na seção "Em Alta" (do ID 2 ao 7, como no seu layout)
  if (trendingGrid) {
    const emAlta = filmes.filter((filme) => filme.id_filme !== 1);

    trendingGrid.innerHTML = emAlta
      .map(
        (filme) => `
        <a href="./pages/cliente/filme_detalhes.html?id=${filme.id_filme}" class="movie-card">
          <img src="${filme.poster}" alt="${filme.titulo}" class="movie-card__poster" />
          <h3 class="movie-card__title">${filme.titulo}</h3>
        </a>
      `
      )
      .join('');
  }

  renderSlide(0);
}