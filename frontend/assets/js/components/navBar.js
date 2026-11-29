export function renderNavbar({ activePage = 'home', basePath = '.' } = {}) {
  const headerEl = document.getElementById('header');
  if (!headerEl) return;

  const carrinho = JSON.parse(localStorage.getItem('bigscreen_carrinho')) || [];
  const totalItens = carrinho.reduce((acc, item) => acc + (item.quantidade || 1), 0);
  const usuarioLogado = JSON.parse(localStorage.getItem('bigscreen_user') || 'null');

  const isFuncionario =
    usuarioLogado &&
    (usuarioLogado.tipo === 'funcionario' || Boolean(usuarioLogado.funcao));

  const links = [
    { id: 'home', label: 'Home', href: `${basePath}/index.html` },
    { id: 'filmes', label: 'Filmes', href: `${basePath}/pages/cliente/filmes.html` },
    { id: 'assinatura', label: 'Assinatura', href: `${basePath}/pages/cliente/clube.html` },
    { id: 'novidades', label: 'Novidades', href: `${basePath}/index.html#em-alta` },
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

  if (!document.getElementById('bs-user-menu-styles')) {
    const style = document.createElement('style');
    style.id = 'bs-user-menu-styles';
    style.textContent = `
      .navbar {
        position: relative;
        z-index: 1001 !important;
      }
      .bs-user-menu-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        z-index: 1002;
      }
      .bs-user-trigger {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        border: none;
        font-family: inherit;
      }
      .bs-user-trigger__chevron {
        transition: transform 0.2s ease;
      }
      .bs-user-menu-wrap.aberto .bs-user-trigger__chevron {
        transform: rotate(180deg);
      }
      .bs-user-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(8, 9, 12, 0.62);
        backdrop-filter: blur(3px);
        z-index: 990;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease;
      }
      .bs-user-backdrop.visivel {
        opacity: 1;
        pointer-events: auto;
      }
      .bs-user-dropdown {
        position: absolute;
        top: calc(100% + 12px);
        right: 0;
        width: 260px;
        background: #16181f;
        border: 1px solid #2a2d3a;
        border-radius: 12px;
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.75);
        padding: 8px;
        z-index: 1005;
        opacity: 0;
        transform: translateY(-8px) scale(0.97);
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      .bs-user-menu-wrap.aberto .bs-user-dropdown {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }
      .bs-user-dropdown__header {
        padding: 10px 12px 12px;
        border-bottom: 1px solid #262830;
        margin-bottom: 6px;
      }
      .bs-user-dropdown__role {
        display: inline-block;
        font-size: 0.66rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        padding: 2px 7px;
        border-radius: 4px;
        margin-bottom: 5px;
        background: rgba(217, 35, 46, 0.18);
        color: #f87171;
      }
      .bs-user-dropdown__nome {
        display: block;
        color: #f9fafb;
        font-weight: 700;
        font-size: 0.92rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .bs-user-dropdown__email {
        display: block;
        color: #9ca3af;
        font-size: 0.78rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 2px;
      }
      .bs-user-dropdown__item {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 10px 12px;
        border-radius: 8px;
        color: #e5e7eb;
        text-decoration: none;
        font-size: 0.88rem;
        font-weight: 600;
        background: transparent;
        border: none;
        cursor: pointer;
        text-align: left;
        transition: background-color 0.15s, color 0.15s;
      }
      .bs-user-dropdown__item:hover {
        background: #232631;
        color: #ffffff;
      }
      .bs-user-dropdown__divider {
        height: 1px;
        background: #262830;
        margin: 6px 0;
      }
      .bs-user-dropdown__item--sair {
        color: #f87171;
      }
      .bs-user-dropdown__item--sair:hover {
        background: rgba(217, 35, 46, 0.14);
        color: #fca5a5;
      }
    `;
    document.head.appendChild(style);
  }

  const primeiroNome = usuarioLogado?.nome ? usuarioLogado.nome.split(' ')[0] : 'Perfil';

  let areaUsuarioHTML = `<a href="${basePath}/pages/auth/login.html" class="btn-entrar">Entrar</a>`;

  if (usuarioLogado) {
    const itensDropdownHTML = isFuncionario
      ? `
        <a href="${basePath}/pages/funcionario/dashboard.html" class="bs-user-dropdown__item" role="menuitem">
          <span>📊</span>
          <span>Painel Dashboard</span>
        </a>

        <a href="${basePath}/pages/perfil.html" class="bs-user-dropdown__item" role="menuitem">
          <span>👤</span>
          <span>Meu Perfil</span>
        </a>

        <a href="${basePath}/pages/cliente/meus_pedidos.html" class="bs-user-dropdown__item" role="menuitem">
          <span>🛍️</span>
          <span>Minhas Compras</span>
        </a>

        <a href="${basePath}/pages/perfil.html#assinatura" class="bs-user-dropdown__item" role="menuitem">
          <span>🪪</span>
          <span>Passe Funcionário</span>
        </a>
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
                ? `<span class="bs-user-dropdown__role">Funcionário</span>`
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