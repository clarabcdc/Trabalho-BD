import { apiGet, apiPost } from '../services/api.js';
import { listarCinemas } from '../services/cinemaService.js';

const API_URL = 'http://localhost:8000';
const usuarioLogado = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');

// Proteção de rota: apenas gerente de unidade pode acessar
if (!usuarioLogado || usuarioLogado.tipo !== 'gerente') {
  window.location.href = '../../index.html';
}

const idCinemaGerente = Number(usuarioLogado.id_cinema);
let bancoUsaCpfFormatado = false;

function limparCPF(v) {
  return String(v || '').replace(/\D/g, '');
}

function formatarCPF(v) {
  const nums = limparCPF(v).slice(0, 11);
  return nums
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function exibirFeedback(texto, tipo = 'sucesso') {
  const el = document.getElementById('msg-feedback');
  if (!el) return;
  el.textContent = texto;
  el.className = `equipe-feedback ${tipo}`;
  el.hidden = false;
}

function normalizarFuncionarios(res) {
  const lista = Array.isArray(res) ? res : res?.funcionarios || [];
  return lista.map((item) => {
    if (Array.isArray(item)) {
      // Ordem padrão do SELECT join pessoa + funcionario: (cpf, nome, email, funcao, id_cinema)
      return {
        cpf: item[0],
        nome: item[1],
        email: item[2],
        funcao: item[3],
        id_cinema: item[4],
      };
    }
    return item;
  });
}

async function carregarFilial() {
  let nomeFilial = usuarioLogado.nome_cinema;

  if (!nomeFilial) {
    const cinemas = await listarCinemas().catch(() => []);
    const cinema = cinemas.find((c) => Number(c.id_cinema) === idCinemaGerente);
    nomeFilial = cinema?.nome || `Unidade #${idCinemaGerente}`;
  }

  document.getElementById('badge-filial').textContent = nomeFilial;
  document.getElementById('func-cinema-nome').value = `${nomeFilial} (ID ${idCinemaGerente})`;
}

async function carregarFuncionarios() {
  const tbody = document.getElementById('tbody-funcionarios');
  const contador = document.getElementById('contador-funcionarios');

  try {
    const res = await apiGet(`/funcionario?id_cinema=${encodeURIComponent(idCinemaGerente)}`);
    const funcionarios = normalizarFuncionarios(res).filter(
      (f) => Number(f.id_cinema) === idCinemaGerente
    );

    if (funcionarios.length > 0) {
      bancoUsaCpfFormatado = String(funcionarios[0].cpf || '').includes('.');
    }

    contador.textContent = `${funcionarios.length} ${
      funcionarios.length === 1 ? 'colaborador' : 'colaboradores'
    }`;

    if (funcionarios.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="tabela-vazia">Nenhum funcionário cadastrado nesta unidade.</td>
        </tr>
      `;
      return;
    }

    const cpfGerenteLimpo = limparCPF(usuarioLogado.cpf);

    tbody.innerHTML = funcionarios
      .map((f) => {
        const ehProprioGerente = limparCPF(f.cpf) === cpfGerenteLimpo;
        const ehGerenteCargo = String(f.funcao || '').toLowerCase().includes('gerente');

        return `
          <tr>
            <td><strong>${f.nome || '--'}</strong></td>
            <td>${formatarCPF(f.cpf)}</td>
            <td>${f.email || '--'}</td>
            <td>
              <span class="badge-funcao ${ehGerenteCargo ? 'badge-funcao--gerente' : ''}">
                ${f.funcao || 'Funcionário'}
              </span>
            </td>
            <td class="col-acoes">
              ${
                ehProprioGerente
                  ? `<span class="tag-voce">Você (Gerente)</span>`
                  : `<button type="button" class="btn-remover-func" data-cpf="${f.cpf}" data-nome="${f.nome}">
                      Remover
                    </button>`
              }
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('.btn-remover-func').forEach((btn) => {
      btn.addEventListener('click', () => removerFuncionario(btn.dataset.cpf, btn.dataset.nome));
    });
  } catch (err) {
    console.error('Erro ao listar funcionários:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="tabela-vazia">Erro ao carregar colaboradores da filial.</td>
      </tr>
    `;
  }
}

async function removerFuncionario(cpfOriginal, nome) {
  const confirmou = window.confirm(
    `Tem certeza que deseja remover o acesso de ${nome} (${formatarCPF(cpfOriginal)})?`
  );
  if (!confirmou) return;

  try {
    const response = await fetch(
      `${API_URL}/funcionario?cpf=${encodeURIComponent(cpfOriginal)}`,
      { method: 'DELETE' }
    );

    if (!response.ok) {
      const msg = await response.json().catch(() => 'Não foi possível remover o funcionário.');
      throw new Error(typeof msg === 'string' ? msg : 'Erro ao remover.');
    }

    exibirFeedback(`Funcionário "${nome}" removido com sucesso.`, 'sucesso');
    await carregarFuncionarios();
  } catch (err) {
    console.error('Erro ao remover funcionário:', err);
    exibirFeedback(err.message || 'Erro ao remover funcionário.', 'erro');
  }
}

document.getElementById('func-cpf')?.addEventListener('input', (e) => {
  e.target.value = formatarCPF(e.target.value);
});

document.getElementById('form-novo-funcionario')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const inputCpf = document.getElementById('func-cpf');
  const inputNome = document.getElementById('func-nome');
  const inputEmail = document.getElementById('func-email');
  const selectFuncao = document.getElementById('func-funcao');
  const btnSalvar = document.getElementById('btn-cadastrar-func');

  const cpfNumeros = limparCPF(inputCpf.value);
  if (cpfNumeros.length !== 11) {
    exibirFeedback('Informe um CPF válido com 11 dígitos.', 'erro');
    return;
  }

  // Mantém o mesmo padrão de máscara dos CPFs já gravados no banco
  const cpfEnvio =
    bancoUsaCpfFormatado || String(usuarioLogado.cpf || '').includes('.')
      ? formatarCPF(cpfNumeros)
      : cpfNumeros;

  btnSalvar.disabled = true;
  btnSalvar.textContent = 'Cadastrando...';

  try {
    await apiPost('/funcionario', {
      cpf: cpfEnvio,
      nome: inputNome.value.trim(),
      email: inputEmail.value.trim(),
      funcao: selectFuncao.value,
      id_cinema: idCinemaGerente,
    });

    inputCpf.value = '';
    inputNome.value = '';
    inputEmail.value = '';
    selectFuncao.selectedIndex = 0;

    exibirFeedback('Funcionário cadastrado!', 'sucesso');
    await carregarFuncionarios();
  } catch (err) {
    console.error('Erro ao cadastrar funcionário:', err);
    exibirFeedback(
      err.message || 'Não foi possível cadastrar.',
      'erro'
    );
  } finally {
    btnSalvar.disabled = false;
    btnSalvar.textContent = '+ Cadastrar Funcionário';
  }
});

async function inicializar() {
  await carregarFilial();
  await carregarFuncionarios();
}

inicializar();