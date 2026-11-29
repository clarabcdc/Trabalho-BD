export function renderNavbar({ activePage = 'home', basePath = '.' } = {}) {
  const headerEl = document.getElementById('header');
  if (!headerEl) return;

  const carrinho = JSON.parse(localStorage.getItem('bigscreen_carrinho')) || [];
  const totalItens = carrinho.reduce((acc, item) => acc + (item.quantidade || 1), 0);
  const usuarioLogado = JSON.parse(localStorage.getItem('bigscreen_user'));

  const links = [
    { id: 'home', label: 'Home', href: `${basePath}/index.html` },
    { id: 'filmes', label: 'Filmes', href: `${basePath}/pages/cliente/filmes.html` },
    { id: 'assinatura', label: 'Assinatura', href: `${basePath}/pages/cliente/clube.html` },
    { id: 'novidades', label: 'Novidades', href: `${basePath}/index.html#em-alta` },
    { id: 'produtos', label: 'Produtos', href: `${basePath}/pages/cliente/produtos.html` },
  ];

  const navLinksHTML = links
    .map(
      (link) => `
      <a 
        href="${link.href}" 
        class="navbar__link ${activePage === link.id ? 'navbar__link--active' : ''}"
      >
        ${link.label}
      </a>
    `
    )
    .join('');

  headerEl.innerHTML = `
    <header class="navbar">
      <a href="${basePath}/index.html" class="navbar__logo">
        <img 
          src="${basePath}/assets/img/icons/Popcorn.svg" 
          alt="Logo Big Screen" 
          class="navbar__logo-img"
        />
        <span class="navbar__logo-text">
          <span>BIG</span>
          <span>SCREEN</span>
        </span>
      </a>

      <nav class="navbar__nav" aria-label="Navegação principal">
        ${navLinksHTML}
      </nav>

      <div class="navbar__actions">
        <a 
          href="${basePath}/pages/cliente/carrinho.html" 
          class="navbar__cart" 
          aria-label="Carrinho de compras"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <span class="navbar__cart-badge ${totalItens === 0 ? 'navbar__cart-badge--hidden' : ''}">
            ${totalItens}
          </span>
        </a>

        ${
          usuarioLogado
            ? `<a href="${
                usuarioLogado.tipo === 'funcionario'
                  ? `${basePath}/pages/funcionario/dashboard.html`
                  : `${basePath}/pages/cliente/meus_pedidos.html`
              }" class="btn-entrar">${usuarioLogado.nome.split(' ')[0]}</a>`
            : `<a href="${basePath}/pages/auth/login.html" class="btn-entrar">Entrar</a>`
        }
      </div>
    </header>
  `;
}