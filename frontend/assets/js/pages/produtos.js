import { apiGet, apiPost } from '../services/api.js';
import { renderNavbar } from '../components/navBar.js';

const inputBusca = document.getElementById('busca');
const listaResultado = document.getElementById('resultado');
const toastEl = document.getElementById('toast');

const usuarioLogado = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');
const ehFuncionario = Boolean(
  usuarioLogado &&
    (usuarioLogado.tipo === 'funcionario' ||
      usuarioLogado.tipo === 'gerente' ||
      usuarioLogado.funcao ||
      usuarioLogado.cargo ||
      usuarioLogado.id_funcionario)
);

let todosProdutos = [];
let toastTimeout = null;
const qtdBalcao = new Map();

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function obterImagemProduto() {
  return '../../assets/img/icons/Popcorn.svg';
}

function mostrarToast(mensagem) {
  if (!toastEl) return;
  toastEl.textContent = mensagem;
  toastEl.classList.add('visivel');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove('visivel'), 2500);
}

function adicionarAoCarrinho(produto) {
  const carrinho = JSON.parse(localStorage.getItem('bigscreen_carrinho')) || [];
  const idx = carrinho.findIndex((i) => i.tipo === 'produto' && Number(i.id_prod) === Number(produto.id_prod));

  if (idx !== -1) {
    carrinho[idx].quantidade = (carrinho[idx].quantidade || 1) + 1;
  } else {
    carrinho.push({
      tipo: 'produto',
      id_prod: produto.id_prod,
      nome: produto.nome,
      valor: Number(produto.valor),
      descricao: produto.descricao,
      tamanho: produto.tamanho,
      imagem: obterImagemProduto(),
      quantidade: 1,
    });
  }

  localStorage.setItem('bigscreen_carrinho', JSON.stringify(carrinho));
  renderNavbar({ activePage: 'produtos', basePath: '../..' });
  mostrarToast(`"${produto.nome}" adicionado ao carrinho!`);
}

function atualizarRodapeBalcao() {
  const barra = document.getElementById('barra-bomboniere');
  if (!barra) {
    console.warn('Elemento #barra-bomboniere não encontrado no produtos.html');
    return;
  }

  let itens = 0;
  let total = 0;
  qtdBalcao.forEach((qtd, id) => {
    const prod = todosProdutos.find((p) => Number(p.id_prod ?? p.id_produto) === id);
    if (prod && qtd > 0) {
      itens += qtd;
      total += Number(prod.valor) * qtd;
    }
  });

  if (itens > 0) {
    barra.hidden = false;
    barra.style.display = 'flex';
    document.getElementById('bomboniere-qtd-total').textContent = `${itens} ${itens === 1 ? 'item' : 'itens'}`;
    document.getElementById('bomboniere-valor-total').textContent = formatarMoeda(total);
  } else {
    barra.hidden = true;
    barra.style.display = 'none';
  }
}

function renderizarProdutos(lista) {
  if (!listaResultado) return;

  if (lista.length === 0) {
    listaResultado.innerHTML = `<p class="text-muted" style="text-align: center; padding: 2rem 0;">Nenhum produto encontrado.</p>`;
    return;
  }

  listaResultado.innerHTML = lista
    .map((prod) => {
      const id = Number(prod.id_prod);
      const exibirTamanho = prod.tamanho ? `<p class="produto-card__tamanho">Tamanho: ${prod.tamanho}</p>` : '';
      const acaoHTML = ehFuncionario
        ? `<div class="balcao-qtd-controle">
             <button type="button" class="btn-qtd" data-acao="menos" data-id="${id}">-</button>
             <span id="qtd-${id}">${qtdBalcao.get(id) || 0}</span>
             <button type="button" class="btn-qtd" data-acao="mais" data-id="${id}">+</button>
           </div>`
        : `<button type="button" class="btn-adicionar" data-id="${id}">Adicionar</button>`;

      return `
        <article class="produto-card">
          <div class="produto-card__esquerda">
            <img src="${obterImagemProduto()}" alt="${prod.nome}" class="produto-card__img" />
            <div class="produto-card__info">
              <h2 class="produto-card__titulo">${prod.nome}</h2>
              <p class="produto-card__descricao">${prod.descricao}</p>
              ${exibirTamanho}
            </div>
          </div>
          <div class="produto-card__direita">
            <span class="produto-card__preco">${formatarMoeda(prod.valor)}</span>
            ${acaoHTML}
          </div>
        </article>
      `;
    })
    .join('');

  if (ehFuncionario) {
    listaResultado.querySelectorAll('.btn-qtd').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const atual = qtdBalcao.get(id) || 0;
        const nova = btn.dataset.acao === 'mais' ? atual + 1 : Math.max(0, atual - 1);
        qtdBalcao.set(id, nova);
        document.getElementById(`qtd-${id}`).textContent = String(nova);
        atualizarRodapeBalcao();
      });
    });
  } else {
    listaResultado.querySelectorAll('.btn-adicionar').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = todosProdutos.find((p) => Number(p.id_prod) === Number(btn.dataset.id));
        if (prod) adicionarAoCarrinho(prod);
      });
    });
  }
}

function configurarBalcao() {
  if (!ehFuncionario) return;

  const modalCpf = document.getElementById('modal-cpf-cliente');
  const modalCad = document.getElementById('modal-cadastro-cliente');
  const inputCpf = document.getElementById('input-cpf-cliente');
  const erroCpf = document.getElementById('erro-cpf-cliente');
  const erroCad = document.getElementById('erro-cadastro-cliente');

  const abrir = (el) => { if (el) el.style.display = 'flex'; };
  const fechar = (el) => { if (el) el.style.display = 'none'; };
  const limparCpf = (v) => String(v || '').replace(/\D/g, '');
  const formatarCpf = (v) =>
    limparCpf(v)
      .slice(0, 11)
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');

  const irParaCompra = (cliente) => {
    sessionStorage.setItem('bigscreen_cliente_atendimento', JSON.stringify(cliente));
    sessionStorage.setItem(
      'bigscreen_selecao',
      JSON.stringify({
        apenasBomboniere: true,
        sessao: null,
        assentos: [],
        quantidadesBomboniere: Array.from(qtdBalcao.entries()).filter(([, q]) => q > 0),
      })
    );
    window.location.href = './compra.html';
  };

  inputCpf?.addEventListener('input', (e) => {
    e.target.value = formatarCpf(e.target.value);
  });

  document.getElementById('btn-continuar-bomboniere')?.addEventListener('click', () => {
    if (inputCpf) inputCpf.value = '';
    if (erroCpf) erroCpf.style.display = 'none';
    abrir(modalCpf);
    setTimeout(() => inputCpf?.focus(), 50);
  });

  document.querySelectorAll('[data-fechar-modal]').forEach((el) => {
    el.addEventListener('click', () => fechar(document.getElementById(el.dataset.fecharModal)));
  });

  document.getElementById('btn-voltar-cpf')?.addEventListener('click', () => {
    fechar(modalCad);
    abrir(modalCpf);
  });

  // 1. Consulta CPF
  document.getElementById('form-buscar-cpf')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (erroCpf) erroCpf.style.display = 'none';

    const cpfNumeros = limparCpf(inputCpf.value);
    if (cpfNumeros.length !== 11) {
      erroCpf.textContent = 'Digite um CPF válido com 11 dígitos.';
      erroCpf.style.display = 'block';
      return;
    }

    const btn = document.getElementById('btn-verificar-cpf');
    btn.disabled = true;
    btn.textContent = 'Verificando...';

    try {
      const res = await apiGet('/cliente');
      const lista = Array.isArray(res) ? res : res?.clientes || [];
      const achado = lista.find((c) => limparCpf(Array.isArray(c) ? c[0] : c?.cpf) === cpfNumeros);

      if (achado) {
        irParaCompra(Array.isArray(achado) ? { cpf: achado[0], nome: achado[1], email: achado[2] } : achado);
      } else {
        const exemplo = lista[0] ? (Array.isArray(lista[0]) ? lista[0][0] : lista[0]?.cpf) : '';
        window.__bancoUsaCpfFormatado = String(exemplo || '').includes('.');

        fechar(modalCpf);
        document.getElementById('cad-cpf').value = formatarCpf(cpfNumeros);
        document.getElementById('cad-nome').value = '';
        document.getElementById('cad-email').value = '';
        if (erroCad) erroCad.style.display = 'none';
        abrir(modalCad);
        setTimeout(() => document.getElementById('cad-nome')?.focus(), 50);
      }
    } catch {
      erroCpf.textContent = 'Erro ao consultar CPF.';
      erroCpf.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Verificar CPF';
    }
  });

  // 2. Cadastro Rápido
  document.getElementById('form-cadastro-cliente')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (erroCad) erroCad.style.display = 'none';

    const cadCpfVal = document.getElementById('cad-cpf').value;
    const cliente = {
      cpf: window.__bancoUsaCpfFormatado ? formatarCpf(cadCpfVal) : limparCpf(cadCpfVal),
      nome: document.getElementById('cad-nome').value.trim(),
      email: document.getElementById('cad-email').value.trim(),
    };

    const btn = document.getElementById('btn-salvar-cadastro');
    btn.disabled = true;
    btn.textContent = 'Cadastrando...';

    try {
      await apiPost('/cliente', cliente);
      irParaCompra(cliente);
    } catch (err) {
      erroCad.textContent = err.message || 'Erro ao cadastrar cliente.';
      erroCad.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Cadastrar e Continuar';
    }
  });
}

function filtrarProdutos() {
  const termo = (inputBusca?.value || '').trim().toLowerCase();
  renderizarProdutos(
    todosProdutos.filter(
      (p) => !termo || p.nome?.toLowerCase().includes(termo) || p.descricao?.toLowerCase().includes(termo)
    )
  );
}

async function inicializar() {
  configurarBalcao();
  try {
    const res = await apiGet('/bomboniere');
    const raw = Array.isArray(res) ? res : res.produtos || [];
    todosProdutos = raw.map((i) =>
      Array.isArray(i) ? { id_prod: i[0], nome: i[1], valor: i[2], descricao: i[3], tamanho: i[4] } : i
    );
    renderizarProdutos(todosProdutos);
  } catch (erro) {
    console.error('Erro ao carregar produtos:', erro);
  }
}

inputBusca?.addEventListener('input', filtrarProdutos);
inicializar();