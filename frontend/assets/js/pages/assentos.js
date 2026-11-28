const API_URL = 'http://localhost:8000';

const params = new URLSearchParams(window.location.search);
const sessao = {
  id_filme: params.get('id_filme') || '1',
  id_cinema: params.get('id_cinema') || '1',
  id_sala: params.get('id_sala') || '1',
  dia: params.get('dia') || '2026-12-16',
  horario: params.get('horario') || '19:00:00'
};

const assentosSelecionados = new Set();

const SVG_POLTRONA = `
  <svg viewBox="0 0 36 38" xmlns="http://www.w3.org/2000/svg">
    <rect x="7" y="2" width="22" height="22" rx="4" />
    <rect x="2" y="13" width="4" height="17" rx="2" />
    <rect x="30" y="13" width="4" height="17" rx="2" />
    <rect x="7" y="25" width="22" height="7" rx="2" />
    <rect x="9" y="32" width="4" height="4" rx="1" />
    <rect x="23" y="32" width="4" height="4" rx="1" />
  </svg>
`;

async function inicializar() {
  try {
    const [resAssentos, resIngressos, resFilmes, resCinemas, resSalas] = await Promise.all([
      fetch(`${API_URL}/assento?id_sala=${sessao.id_sala}`),
      fetch(`${API_URL}/ingresso?id_sala=${sessao.id_sala}&dia=${sessao.dia}&horario=${sessao.horario}`),
      fetch(`${API_URL}/filmes`),
      fetch(`${API_URL}/cinema`),
      fetch(`${API_URL}/sala`)
    ]);

    const assentos = await resAssentos.json();
    const ingressos = await resIngressos.json();
    const filmes = await resFilmes.json();
    const cinemas = await resCinemas.json();
    const salas = await resSalas.json();

    const filme = filmes.find(f => String(f.id_filme) === String(sessao.id_filme)) || filmes[0];
    const cinema = cinemas.find(c => String(c.id_cinema) === String(sessao.id_cinema)) || cinemas[0];
    const sala = salas.find(s => String(s.id_sala) === String(sessao.id_sala)) || salas[0];

    preencherInfos(filme, cinema, sala);

    const ocupados = new Set(ingressos.map(i => String(i.numero_assento).trim()));
    desenharMapa(assentos, ocupados);
  } catch (err) {
    console.error('Erro ao buscar dados da sessão:', err);
  }
}

function preencherInfos(filme, cinema, sala) {
  const nomeCinema = cinema?.nome || 'BS Shopping Paulista';
  const formato = sala?.formato_exibicao || '3D';
  const hora = sessao.horario.slice(0, 5);
  const [, mes, dia] = sessao.dia.split('-');
  const dataFmt = `${dia}/${mes}`;

  document.getElementById('top-cinema-sala').textContent = `${nomeCinema} - SALA ${sessao.id_sala} - ${formato}`;
  document.getElementById('top-dia').textContent = dataFmt;
  document.getElementById('top-horario').textContent = hora;

  if (filme) {
    document.getElementById('resumo-poster').src = filme.poster;
    document.getElementById('resumo-titulo').textContent = filme.titulo;
    document.getElementById('resumo-classificacao').textContent = filme.classificacao;
    document.getElementById('resumo-audio').textContent = filme.audio;
  }

  document.getElementById('resumo-formato').textContent = formato;
  document.getElementById('resumo-cinema-local').innerHTML = `${nomeCinema}<br>${cinema?.localizacao || ''}`;
  document.getElementById('resumo-sala').textContent = `SALA ${sessao.id_sala} - ${formato}`;
  document.getElementById('resumo-data-hora').textContent = `${dataFmt} ${hora}`;
}

function desenharMapa(assentos, ocupados) {
  const grid = document.getElementById('mapa-grid');
  grid.innerHTML = '';

  const fileiras = {};
  assentos.forEach(a => {
    const raw = String(a.numero).trim();
    const match = raw.match(/^([A-Za-z]+|\d+)[-\s]?(\d+)$/);
    const chave = match ? match[1].toUpperCase() : 'A';
    const ordem = match ? parseInt(match[2], 10) : 0;

    if (!fileiras[chave]) fileiras[chave] = [];
    fileiras[chave].push({ numero: raw, ordem });
  });

  const chavesOrdenadas = Object.keys(fileiras).sort().reverse();

  chavesOrdenadas.forEach(chave => {
    const row = document.createElement('div');
    row.className = 'fileira';

    const rotuloEsq = document.createElement('span');
    rotuloEsq.className = 'fileira__rotulo';
    rotuloEsq.textContent = chave;

    const rotuloDir = document.createElement('span');
    rotuloDir.className = 'fileira__rotulo';
    rotuloDir.textContent = chave;

    const cadeirasDiv = document.createElement('div');
    cadeirasDiv.className = 'fileira__cadeiras';

    const listaOrdenada = fileiras[chave].sort((a, b) => a.ordem - b.ordem);
    const meio = Math.ceil(listaOrdenada.length / 2);

    listaOrdenada.forEach((c, index) => {
      if (index === meio && listaOrdenada.length >= 6) {
        const corredor = document.createElement('span');
        corredor.className = 'corredor-central';
        cadeirasDiv.appendChild(corredor);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'poltrona';
      btn.innerHTML = `${SVG_POLTRONA}<span class="poltrona__numero">${c.numero}</span>`;

      if (ocupados.has(c.numero)) {
        btn.classList.add('poltrona--ocupada');
        btn.disabled = true;
      } else {
        btn.classList.add('poltrona--disponivel');
        btn.addEventListener('click', () => {
          if (assentosSelecionados.has(c.numero)) {
            assentosSelecionados.delete(c.numero);
            btn.classList.remove('poltrona--selecionada');
            btn.classList.add('poltrona--disponivel');
          } else {
            assentosSelecionados.add(c.numero);
            btn.classList.remove('poltrona--disponivel');
            btn.classList.add('poltrona--selecionada');
          }
          atualizarResumo();
        });
      }

      cadeirasDiv.appendChild(btn);
    });

    row.append(rotuloEsq, cadeirasDiv, rotuloDir);
    grid.appendChild(row);
  });
}

function atualizarResumo() {
  const linhaAssentos = document.getElementById('linha-assentos');
  const listaTexto = document.getElementById('lista-assentos-texto');
  const itensSpan = document.getElementById('resumo-itens');
  const btnAvancar = document.getElementById('btn-avancar');

  const lista = Array.from(assentosSelecionados);
  itensSpan.textContent = String(lista.length);

  if (lista.length > 0) {
    linhaAssentos.style.display = 'flex';
    listaTexto.textContent = lista.join(', ');
    btnAvancar.disabled = false;
  } else {
    linhaAssentos.style.display = 'none';
    btnAvancar.disabled = true;
  }
}

document.getElementById('btn-limpar').addEventListener('click', () => {
  assentosSelecionados.clear();
  document.querySelectorAll('.poltrona--selecionada').forEach(el => {
    el.classList.remove('poltrona--selecionada');
    el.classList.add('poltrona--disponivel');
  });
  atualizarResumo();
});

document.getElementById('btn-voltar').addEventListener('click', () => history.back());

document.getElementById('btn-avancar').addEventListener('click', () => {
  sessionStorage.setItem('bigscreen_selecao', JSON.stringify({
    sessao,
    assentos: Array.from(assentosSelecionados)
  }));
  window.location.href = './compra.html';
});

inicializar();