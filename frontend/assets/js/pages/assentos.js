import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';
import { apiGet } from '../services/api.js';

const params = new URLSearchParams(window.location.search);
const sessao = {
  id_filme: Number(params.get('id_filme')) || null,
  id_cinema: Number(params.get('id_cinema')) || null,
  id_sala: Number(params.get('id_sala')) || null,
  dia: (params.get('dia') || '').split('T')[0],
  horario: params.get('horario') || ''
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

function normalizarLista(res, chave) {
  if (Array.isArray(res)) return res;
  if (res && Array.isArray(res[chave])) return res[chave];
  return [];
}

async function inicializar() {
  if (!sessao.id_sala || !sessao.dia || !sessao.horario) {
    document.getElementById('mapa-grid').innerHTML =
      '<p class="text-muted">Sessão inválida ou não informada na URL. Volte e escolha um horário.</p>';
    return;
  }

  try {
    const queryIngresso = new URLSearchParams({
      id_sala: String(sessao.id_sala),
      dia: sessao.dia,
      horario: sessao.horario
    }).toString();

    const [resAssentos, resIngressos, filmes, cinemas, resSalas] = await Promise.all([
      apiGet(`/assento?id_sala=${sessao.id_sala}`).catch(() => []),
      apiGet(`/ingresso?${queryIngresso}`).catch(() => []),
      listarFilmes().catch(() => []),
      listarCinemas().catch(() => []),
      apiGet('/sala').catch(() => [])
    ]);

    const assentosRaw = normalizarLista(resAssentos, 'assentos');
    const assentos = assentosRaw
      .map((a) => (Array.isArray(a) ? { id_sala: a[0], numero: a[1] } : a))
      .filter((a) => Number(a.id_sala) === sessao.id_sala);

    const ingressosRaw = normalizarLista(resIngressos, 'ingressos');
    const ingressos = ingressosRaw.map((i) =>
      Array.isArray(i)
        ? { dia: i[4], horario: i[5], id_sala: i[6], numero_assento: i[7] }
        : i
    );

    const salasRaw = normalizarLista(resSalas, 'salas');
    const salas = salasRaw.map((s) =>
      Array.isArray(s)
        ? { id_sala: s[0], num_assentos: s[1], formato_exibicao: s[2], id_cinema: s[3] }
        : s
    );

    const sala = salas.find((s) => Number(s.id_sala) === sessao.id_sala) || {};
    const idCinemaReal = sessao.id_cinema || Number(sala.id_cinema);
    sessao.id_cinema = idCinemaReal;

    const cinema = cinemas.find((c) => Number(c.id_cinema) === idCinemaReal) || {};
    const filme = filmes.find((f) => Number(f.id_filme) === sessao.id_filme) || null;

    preencherInfos(filme, cinema, sala);

    const ocupados = new Set(
      ingressos
        .filter((i) => {
          const mesmoDia = !i.dia || String(i.dia).split('T')[0] === sessao.dia;
          const mesmoHorario = !i.horario || String(i.horario).slice(0, 5) === sessao.horario.slice(0, 5);
          const mesmaSala = !i.id_sala || Number(i.id_sala) === sessao.id_sala;
          return mesmoDia && mesmoHorario && mesmaSala;
        })
        .map((i) => String(i.numero_assento).trim())
    );

    desenharMapa(assentos, ocupados);
  } catch (err) {
    console.error('Erro ao buscar dados da sessão:', err);
  }
}

function preencherInfos(filme, cinema, sala) {
  const nomeCinema = cinema?.nome || 'Cinema';
  const formato = sala?.formato_exibicao || '2D';
  const hora = sessao.horario.slice(0, 5);
  const [, mes, dia] = sessao.dia.split('-');
  const dataFmt = dia && mes ? `${dia}/${mes}` : sessao.dia;

  document.getElementById('top-cinema-sala').textContent = `${nomeCinema} - SALA ${sessao.id_sala} - ${formato}`;
  document.getElementById('top-dia').textContent = dataFmt;
  document.getElementById('top-horario').textContent = hora;

  if (filme) {
    document.getElementById('resumo-poster').src = filme.poster;
    document.getElementById('resumo-titulo').textContent = filme.titulo;
    document.getElementById('resumo-classificacao').textContent = filme.classificacao || '--';
    document.getElementById('resumo-audio').textContent = filme.audio || '--';
  } else {
    document.getElementById('resumo-titulo').textContent = 'Filme não encontrado';
  }

  document.getElementById('resumo-formato').textContent = formato;
  document.getElementById('resumo-cinema-local').innerHTML = `${nomeCinema}<br>${cinema?.localizacao || ''}`;
  document.getElementById('resumo-sala').textContent = `SALA ${sessao.id_sala} - ${formato}`;
  document.getElementById('resumo-data-hora').textContent = `${dataFmt} ${hora}`;
}

function desenharMapa(assentos, ocupados) {
  const grid = document.getElementById('mapa-grid');
  grid.innerHTML = '';

  if (assentos.length === 0) {
    grid.innerHTML = '<p class="text-muted">Nenhum assento cadastrado para esta sala.</p>';
    return;
  }

  const fileiras = {};
  assentos.forEach((a) => {
    const raw = String(a.numero).trim();
    const match = raw.match(/^([A-Za-z]+|\d+)[-\s]?(\d+)$/);
    const chave = match ? match[1].toUpperCase() : 'A';
    const ordem = match ? parseInt(match[2], 10) : 0;

    if (!fileiras[chave]) fileiras[chave] = [];
    fileiras[chave].push({ numero: raw, ordem });
  });

  const chavesOrdenadas = Object.keys(fileiras).sort().reverse();

  chavesOrdenadas.forEach((chave) => {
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
  document.querySelectorAll('.poltrona--selecionada').forEach((el) => {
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