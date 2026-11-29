const usuarioRaw = localStorage.getItem('bigscreen_user');
const usuario = usuarioRaw ? JSON.parse(usuarioRaw) : null;

// Apenas funcionário ou gerente podem acessar o painel
if (!usuario || (usuario.tipo !== 'funcionario' && usuario.tipo !== 'gerente')) {
  window.location.href = '../auth/login.html';
} else {
  const primeiroNome = (usuario.nome || '').trim().split(/\s+/)[0] || 'Funcionário';

  const elSaudacao = document.getElementById('saudacao-funcionario');
  const elNomeCinema = document.getElementById('nome-cinema');
  const elEnderecoCinema = document.getElementById('endereco-cinema');
  const elFuncao = document.getElementById('funcao-funcionario');

  if (elSaudacao) elSaudacao.textContent = `Olá, ${primeiroNome}!`;
  if (elNomeCinema) elNomeCinema.textContent = usuario.nome_cinema || 'Unidade não informada';
  if (elEnderecoCinema) elEnderecoCinema.textContent = usuario.localizacao_cinema || '';
  if (elFuncao) elFuncao.textContent = usuario.funcao || 'Funcionário';

  // Módulos exclusivos para Gerente de Unidade
  const ehGerente = usuario.tipo === 'gerente';
  const secaoGerencia = document.getElementById('modulos-gerencia');

  if (ehGerente && secaoGerencia) {
    secaoGerencia.hidden = false;
  }
}