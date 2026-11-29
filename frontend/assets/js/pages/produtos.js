import { apiGet } from '../services/api.js';
import { renderNavbar } from '../components/navBar.js';

const inputBusca = document.getElementById('busca');
const listaResultado = document.getElementById('resultado');
const toastEl = document.getElementById('toast');

let todosProdutos = [];
let toastTimeout = null;

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function obterImagemProduto(nome) {
  const n = String(nome || '').toLowerCase();
  if (n.includes('combo')) return '../../assets/img/produtos/combo_kids.png';
  if (n.includes('coca') || n.includes('refri') || n.includes('bebida')) {
    return '../../assets/img/produtos/coca_zero.png';
  }
  return '../../assets/img/produtos/pipoca_salgada.png';
}

function mostrarToast(mensagem) {
  if (!toastEl) return;
  toastEl.textContent = mensagem;
  toastEl.classList.add('visivel');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove('visivel');
  }, 2500);
}

function adicionarAoCarrinho(produto) {
  const carrinho = JSON.parse(localStorage.getItem('bigscreen_carrinho')) || [];

  const indexExistente = carrinho.findIndex(
    (item) => item.tipo === 'produto' && Number(item.id_prod) === Number(produto.id_prod)
  );

  if (indexExistente !== -1) {
    carrinho[indexExistente].quantidade = (carrinho[indexExistente].quantidade || 1) + 1;
  } else {
    carrinho.push({
      tipo: 'produto',
      id_prod: produto.id_prod,
      nome: produto.nome,
      valor: Number(produto.valor),
      descricao: produto.descricao,
      tamanho: produto.tamanho,
      imagem: obterImagemProduto(produto.nome),
      quantidade: 1,
    });
  }

  localStorage.setItem('bigscreen_carrinho', JSON.stringify(carrinho));

  renderNavbar({ activePage: 'produtos', basePath: '../..' });
  mostrarToast(`"${produto.nome}" adicionado ao carrinho!`);
}

function renderizarProdutos(lista) {
  if (!listaResultado) return;

  if (lista.length === 0) {
    listaResultado.innerHTML = `
      <p class="text-muted" style="text-align: center; padding: 2rem 0;">
        Nenhum produto encontrado.
      </p>
    `;
    return;
  }

  listaResultado.innerHTML = lista
    .map((prod) => {
      const imagem = obterImagemProduto(prod.nome);
      const exibirTamanho = prod.tamanho
        ? `<p class="produto-card__tamanho">Tamanho: ${prod.tamanho}</p>`
        : '';

      return `
        <article class="produto-card">
          <div class="produto-card__esquerda">
            <img
              src="${imagem}"
              alt="${prod.nome}"
              class="produto-card__img"
              onerror="this.src='../../assets/img/icons/Popcorn.svg'"
            />
            <div class="produto-card__info">
              <h2 class="produto-card__titulo">${prod.nome}</h2>
              <p class="produto-card__descricao">${prod.descricao}</p>
              ${exibirTamanho}
            </div>
          </div>

          <div class="produto-card__direita">
            <span class="produto-card__preco">${formatarMoeda(prod.valor)}</span>
            <button
              type="button"
              class="btn-adicionar"
              data-id="${prod.id_prod}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              Adicionar
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  listaResultado.querySelectorAll('.btn-adicionar').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idProd = Number(btn.dataset.id);
      const produtoSelecionado = todosProdutos.find((p) => Number(p.id_prod) === idProd);
      if (produtoSelecionado) {
        adicionarAoCarrinho(produtoSelecionado);
      }
    });
  });
}

function filtrarProdutos() {
  const termo = (inputBusca?.value || '').trim().toLowerCase();

  const filtrados = todosProdutos.filter(
    (prod) =>
      !termo ||
      prod.nome?.toLowerCase().includes(termo) ||
      prod.descricao?.toLowerCase().includes(termo)
  );

  renderizarProdutos(filtrados);
}

async function inicializar() {
  try {
    const res = await apiGet('/bomboniere');
    const rawLista = Array.isArray(res) ? res : res.produtos || [];

    todosProdutos = rawLista.map((item) => {
      if (Array.isArray(item)) {
        return {
          id_prod: item[0],
          nome: item[1],
          valor: item[2],
          descricao: item[3],
          tamanho: item[4],
        };
      }
      return item;
    });

    renderizarProdutos(todosProdutos);
  } catch (erro) {
    console.error('Erro ao carregar produtos da bomboniere:', erro);
    if (listaResultado) {
      listaResultado.innerHTML = `<p class="text-muted" style="text-align: center;">Erro ao conectar com o servidor.</p>`;
    }
  }
}

inputBusca?.addEventListener('input', filtrarProdutos);

inicializar();