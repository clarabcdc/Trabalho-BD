import { listarFilmes } from '../services/filmesService.js';
import { listarCinemas } from '../services/cinemaService.js';
import { apiGet, apiPost } from '../services/api.js';

const params = new URLSearchParams(window.location.search);
const sessao = {
  id_filme: Number(params.get('id_filme')) || null,
  id_cinema: Number(params.get('id_cinema')) || null,
  id_sala: Number(params.get('id_sala')) || null,
  dia: normalizarDataISO(params.get('dia') || ''),
  horario: normalizarHorario(params.get('horario') || '')
};

const usuarioRaw = localStorage.getItem('bigscreen_user');
const usuarioLogado = usuarioRaw ? JSON.parse(usuarioRaw) : null;
const ehFuncionario = Boolean(
  usuarioLogado &&
    (usuarioLogado.tipo === 'funcionario' || usuarioLogado.tipo === 'gerente')
);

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

// Converte "YYYY-MM-DD", ISO com T ou data GMT ("Wed, 02 Dec 2026...") para "YYYY-MM-DD"
function normalizarDataISO(valor) {
  if (!valor) return '';
  const str = String(valor).trim();

  const matchISO = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (matchISO) return matchISO[1];

  const dt = new Date(str);
  if (!Number.isNaN(dt.getTime())) {
    return dt.toISOString().split('T')[0];
  }

  return str;
}

// Converte "19:30", "19:30:00" ou "0 days 19:30:00" para "19:30"
function normalizarHorario(valor) {
  if (!valor) return '';
  const str = String(valor).trim();
  const matchHora = str.match(/(\d{1,2}:\d{2})/);
  if (matchHora) {
    const [h, m] = matchHora[1].split(':');
    return `${h.padStart(2, '0')}:${m}`;
  }
  return str.slice(0, 5);
}

function formatarCPF(valor) {
  const nums = String(valor || '').replace(/\D/g, '').slice(0, 11);
  return nums
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function limparCPF(valor) {
  return String(valor || '').replace(/\D/g, '');
}

function abrirModal(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = false;
}

function fecharModal(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = true;
}

function prosseguirParaCompra() {
  sessionStorage.setItem(
    'bigscreen_selecao',
    JSON.stringify({
      sessao,
      assentos: Array.from(assentosSelecionados)
    })
  );
  window.location.href = './compra.html';
}

function iniciarFluxoAvancoCompra() {
  if (!ehFuncionario) {
    prosseguirParaCompra();
    return;
  }

  const inputCpf = document.getElementById('input-cpf-cliente');
  const erroCpf = document.getElementById('erro-cpf-cliente');

  if (inputCpf) inputCpf.value = '';
  if (erroCpf) erroCpf.hidden = true;

  abrirModal('modal-cpf-cliente');
  setTimeout(() => inputCpf?.focus(), 50);

  window.__onClienteBalcaoConfirmado = (cliente) => {
    sessionStorage.setItem(
      'bigscreen_cliente_atendimento',
      JSON.stringify({
        cpf: limparCPF(cliente.cpf),
        nome: cliente.nome,
        email: cliente.email || '',
        atendido_por: usuarioLogado.cpf || usuarioLogado.id_funcionario || usuarioLogado.nome
      })
    );
    fecharModal('modal-cpf-cliente');
    fecharModal('modal-cadastro-cliente');
    prosseguirParaCompra();
  };
}

function configurarModaisClienteBalcao() {
  const inputCpf = document.getElementById('input-cpf-cliente');
  const formCpf = document.getElementById('form-buscar-cpf');
  const erroCpf = document.getElementById('erro-cpf-cliente');
  const btnVerificar = document.getElementById('btn-verificar-cpf');

  const formCadastro = document.getElementById('form-cadastro-cliente');
  const cadCpf = document.getElementById('cad-cpf');
  const cadNome = document.getElementById('cad-nome');
  const cadEmail = document.getElementById('cad-email');
  const erroCadastro = document.getElementById('erro-cadastro-cliente');
  const btnSalvarCadastro = document.getElementById('btn-salvar-cadastro');
  const btnVoltarCpf = document.getElementById('btn-voltar-cpf');

  if (!formCpf || !formCadastro) return;

  inputCpf?.addEventListener('input', (e) => {
    e.target.value = formatarCPF(e.target.value);
  });

  document.querySelectorAll('[data-fechar-modal]').forEach((el) => {
    el.addEventListener('click', () => {
      fecharModal(el.dataset.fecharModal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      fecharModal('modal-cpf-cliente');
      fecharModal('modal-cadastro-cliente');
    }
  });

  btnVoltarCpf?.addEventListener('click', () => {
    fecharModal('modal-cadastro-cliente');
    abrirModal('modal-cpf-cliente');
  });

  // 1. Consulta GET /cliente where cpf=...
  formCpf.addEventListener('submit', async (e) => {
    e.preventDefault();
    erroCpf.hidden = true;

    const cpfNumeros = limparCPF(inputCpf.value);
    if (cpfNumeros.length !== 11) {
      erroCpf.textContent = 'Digite um CPF válido com 11 dígitos.';
      erroCpf.hidden = false;
      return;
    }

    btnVerificar.disabled = true;
    btnVerificar.textContent = 'Verificando...';

    try {
      const resposta = await apiGet('/cliente');
      const lista = Array.isArray(resposta) ? resposta : resposta?.clientes || [];

      const encontrado = lista.find((item) => {
        const cpfItem = Array.isArray(item) ? item[0] : item?.cpf;
        return limparCPF(cpfItem) === cpfNumeros;
      });

      if (encontrado) {
        const clienteNormalizado = Array.isArray(encontrado)
          ? { cpf: encontrado[0], nome: encontrado[1], email: encontrado[2] }
          : encontrado;

        window.__onClienteBalcaoConfirmado?.(clienteNormalizado);
      } else {
        // Verifica se os CPFs do banco estão salvos com máscara (ex: 000.000.000-00)
        const exemploCpf = lista[0] ? (Array.isArray(lista[0]) ? lista[0][0] : lista[0]?.cpf) : '';
        window.__bancoUsaCpfFormatado = String(exemploCpf || '').includes('.');

        fecharModal('modal-cpf-cliente');
        cadCpf.value = formatarCPF(cpfNumeros);
        cadNome.value = '';
        cadEmail.value = '';
        erroCadastro.hidden = true;
        abrirModal('modal-cadastro-cliente');
        setTimeout(() => cadNome.focus(), 50);
      }
    } catch (erro) {
      console.error('Erro ao consultar CPF:', erro);
      erroCpf.textContent = 'Erro ao consultar CPF. Tente novamente.';
      erroCpf.hidden = false;
    } finally {
      btnVerificar.disabled = false;
      btnVerificar.textContent = 'Verificar CPF';
    }
  });

  // 2. Cadastra via POST /cliente e prossegue
  formCadastro.addEventListener('submit', async (e) => {
    e.preventDefault();
    erroCadastro.hidden = true;

    const cpfLimpo = limparCPF(cadCpf.value);
    const nome = cadNome.value.trim();
    const email = cadEmail.value.trim();

    btnSalvarCadastro.disabled = true;
    btnSalvarCadastro.textContent = 'Cadastrando...';

    const cpfParaEnvio = window.__bancoUsaCpfFormatado
      ? formatarCPF(cadCpf.value)
      : limparCPF(cadCpf.value);

    try {
      await apiPost('/cliente', {
        cpf: cpfParaEnvio,
        nome,
        email
      });

      window.__onClienteBalcaoConfirmado?.({
        cpf: cpfParaEnvio,
        nome,
        email
      });
    } catch (erro) {
      console.error('Erro ao cadastrar cliente:', erro);
      erroCadastro.textContent = erro.message || 'Erro ao realizar o cadastro.';
      erroCadastro.hidden = false;
    } finally {
      btnSalvarCadastro.disabled = false;
      btnSalvarCadastro.textContent = 'Cadastrar e Continuar';
    }
  });
}

async function inicializar() {
  configurarModaisClienteBalcao();

  if (!sessao.id_sala || !sessao.dia || !sessao.horario) {
    document.getElementById('mapa-grid').innerHTML =
      '<p class="text-muted">Sessão inválida ou não informada na URL. Volte e escolha um horário.</p>';
    return;
  }

  try {
    // Busca todos os ingressos e filtra no front para evitar divergência de formato de data/hora na query
    const [resAssentos, resIngressos, filmes, cinemas, resSalas] = await Promise.all([
      apiGet(`/assento?id_sala=${sessao.id_sala}`).catch(() => []),
      apiGet('/ingresso').catch(() => []),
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
        ? {
            id_ingresso: i[0],
            preco: i[1],
            categoria: i[2],
            id_compra: i[3],
            dia: i[4],
            horario: i[5],
            id_sala: i[6],
            numero_assento: i[7]
          }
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

    // 1. Assentos já comprados no banco de dados para esta sala, dia e horário
    const ocupados = new Set(
      ingressos
        .filter((i) => {
          const diaIng = normalizarDataISO(i.dia);
          const horaIng = normalizarHorario(i.horario);
          const salaIng = Number(i.id_sala);

          return (
            salaIng === sessao.id_sala &&
            diaIng === sessao.dia &&
            horaIng === sessao.horario
          );
        })
        .map((i) => String(i.numero_assento).trim().toUpperCase())
    );

    // 2. Também bloqueia assentos que o usuário já colocou no carrinho para essa mesma sessão
    const carrinhoLocal = JSON.parse(localStorage.getItem('bigscreen_carrinho') || '[]');
    carrinhoLocal.forEach((item) => {
      if (
        Number(item.sessao?.id_sala) === sessao.id_sala &&
        normalizarDataISO(item.sessao?.dia) === sessao.dia &&
        normalizarHorario(item.sessao?.horario) === sessao.horario
      ) {
        (item.ingressos || []).forEach((ing) => {
          if (ing.numero_assento) {
            ocupados.add(String(ing.numero_assento).trim().toUpperCase());
          }
        });
      }
    });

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
    const raw = String(a.numero).trim().toUpperCase();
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
        btn.title = `Assento ${c.numero} indisponível`;
      } else {
        btn.classList.add('poltrona--disponivel');
        btn.title = `Selecionar assento ${c.numero}`;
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
  iniciarFluxoAvancoCompra();
});

inicializar();