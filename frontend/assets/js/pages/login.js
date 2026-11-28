import { API_BASE_URL } from '../services/api.js';

const form = document.getElementById('form-login');
const inputEmail = document.getElementById('email');
const inputSenha = document.getElementById('senha');


// Vê quando um login foi concluido
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();


  // Enviando requisição POST
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
    },
      body: JSON.stringify({
        email: inputEmail.value,
        senha: inputSenha.value,
      }),
    });

    console.log(response.body);
    if (!response.ok) {
            alert('Erro ao enviar a solicitação de login.');
        return;
        }


    const usuario = await response.json();
    localStorage.setItem('bigscreen_user', JSON.stringify(usuario));

    window.location.href = usuario.tipo === 'funcionario'
      ? '../funcionario/dashboard.html'
      : '../cliente/filmes.html';
  } catch (erro) {
    alert('Erro ao enviar a solicitação de login.');;
  } 
});