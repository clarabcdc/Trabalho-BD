export function renderNavbar({ activePage = 'home', basePath = '.' } = {}) {
  const headerEl = document.getElementById('header');
  if (!headerEl) return;

  const carrinho = JSON.parse(localStorage.getItem('bigscreen_carrinho')) || [];
  const totalItens = carrinho.reduce((acc, item) => acc + (item.quantidade || 1), 0);
  const usuarioLogado = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');

  const isGerente = usuarioLogado?.tipo === 'gerente';
  const isFuncionario =
    usuarioLogado &&
    (usuarioLogado.tipo === 'funcionario' ||
      isGerente ||
      Boolean(usuarioLogado.funcao));

  const links = [
    { id: 'home', label: 'Home', href: `${basePath}/index.html` },
    { id: 'filmes', label: 'Filmes', href: `${basePath}/pages/cliente/filmes.html` },
    ...(!isFuncionario
      ? [{ id: 'assinatura', label: 'Assinatura', href: `${basePath}/pages/cliente/clube.html` }]
      : []),
    { id: 'produtos', label: 'Produtos', href: `${basePath}/pages/cliente/produtos.html` },
  ];

  if (isFuncionario) {
    links.push({
      id: 'dashboard',
      label: 'Dashboard',
      href: `${basePath}/pages/funcionario/dashboard.html`,
    });
  }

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

  const primeiroNome = usuarioLogado?.nome ? usuarioLogado.nome.split(' ')[0] : 'Perfil';

  let areaUsuarioHTML = `<a href="${basePath}/pages/auth/login.html" class="btn-entrar">Entrar</a>`;

  if (usuarioLogado) {
    const labelCargo = isGerente ? 'Gerente de Unidade' : 'Funcionário';

    const itensGerenteHTML = isGerente
      ? ''
      : '';

    const itensDropdownHTML = isFuncionario
      ? `
        <a href="${basePath}/pages/funcionario/dashboard.html" class="bs-user-dropdown__item" role="menuitem">
          <span>📊</span>
          <span>Painel Dashboard</span>
        </a>

        <a href="${basePath}/pages/funcionario/buscar_cliente.html" class="bs-user-dropdown__item" role="menuitem">
          <span>🔎</span>
          <span>Buscar Cliente</span>
        </a>

        ${
          isGerente
            ? `
          <a href="${basePath}/pages/funcionario/funcionarios.html" class="bs-user-dropdown__item" role="menuitem">
            <span>👥</span>
            <span>Gerenciar Equipe</span>
          </a>

          <a href="${basePath}/pages/funcionario/programacao.html" class="bs-user-dropdown__item" role="menuitem">
            <span>🎬</span>
            <span>Filmes e Sessões</span>
          </a>
        `
            : ''
        }

        <a href="${basePath}/pages/cliente/filmes.html" class="bs-user-dropdown__item" role="menuitem">
          <span>🎟️</span>
          <span>Venda Ingresso</span>
        </a>

        <a href="${basePath}/pages/cliente/produtos.html" class="bs-user-dropdown__item" role="menuitem">
          <span>🍿</span>
          <span>Venda Bomboniere</span>
        </a>

        ${itensGerenteHTML}
      `
      : `
        <a href="${basePath}/pages/perfil.html" class="bs-user-dropdown__item" role="menuitem">
          <span>👤</span>
          <span>Meu Perfil</span>
        </a>

        <a href="${basePath}/pages/cliente/meus_pedidos.html" class="bs-user-dropdown__item" role="menuitem">
          <span>🛍️</span>
          <span>Minhas Compras</span>
        </a>

        <a href="${basePath}/pages/cliente/minha_assinatura.html" class="bs-user-dropdown__item" role="menuitem">
          <span>⭐</span>
          <span>Minha Assinatura</span>
        </a>
      `;

    areaUsuarioHTML = `
      <div class="bs-user-menu-wrap" id="bs-user-menu-wrap">
        <button type="button" class="btn-entrar bs-user-trigger" id="bs-user-trigger" aria-expanded="false" aria-haspopup="true">
          <span>${primeiroNome}</span>
          <svg class="bs-user-trigger__chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>

        <div class="bs-user-dropdown" id="bs-user-dropdown" role="menu">
          <div class="bs-user-dropdown__header">
            ${
              isFuncionario
                ? `<span class="bs-user-dropdown__role">${labelCargo}</span>`
                : ''
            }
            <span class="bs-user-dropdown__nome">${usuarioLogado.nome || primeiroNome}</span>
            <span class="bs-user-dropdown__email">${usuarioLogado.email || ''}</span>
          </div>

          ${itensDropdownHTML}

          <div class="bs-user-dropdown__divider"></div>

          <button type="button" class="bs-user-dropdown__item bs-user-dropdown__item--sair" id="bs-btn-logout" role="menuitem">
            <span>🚪</span>
            <span>Sair da Conta</span>
          </button>
        </div>
      </div>
    `;
  }

  const carrinhoHTML = !isFuncionario
    ? `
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
    `
    : '';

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
        ${carrinhoHTML}
        ${areaUsuarioHTML}
      </div>
    </header>
  `;

  if (usuarioLogado) {
    let backdrop = document.getElementById('bs-user-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'bs-user-backdrop';
      backdrop.className = 'bs-user-backdrop';
      document.body.appendChild(backdrop);
    }

    const wrap = document.getElementById('bs-user-menu-wrap');
    const trigger = document.getElementById('bs-user-trigger');
    const btnLogout = document.getElementById('bs-btn-logout');

    const fecharMenu = () => {
      wrap?.classList.remove('aberto');
      backdrop?.classList.remove('visivel');
      trigger?.setAttribute('aria-expanded', 'false');
    };

    const alternarMenu = (e) => {
      e.stopPropagation();
      const estaAberto = wrap?.classList.contains('aberto');
      if (estaAberto) {
        fecharMenu();
      } else {
        wrap?.classList.add('aberto');
        backdrop?.classList.add('visivel');
        trigger?.setAttribute('aria-expanded', 'true');
      }
    };

    trigger?.addEventListener('click', alternarMenu);
    backdrop?.addEventListener('click', fecharMenu);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fecharMenu();
    });

    btnLogout?.addEventListener('click', () => {
      localStorage.removeItem('bigscreen_user');
      sessionStorage.clear();
      window.location.href = `${basePath}/index.html`;
    });
  }
}