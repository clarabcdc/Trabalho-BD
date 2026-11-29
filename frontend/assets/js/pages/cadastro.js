import { API_BASE_URL } from '../services/api.js';

const form = document.getElementById('form-cadastro');
const inputNome = document.getElementById('nome');
const inputEmail = document.getElementById('email');
const inputCPF = document.getElementById('cpf');



// Vê quando um cadastro foi feito
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();


  // Enviando requisição POST
  try {
    const response = await fetch(`${API_BASE_URL}/cadastro`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
    },
      body: JSON.stringify({
        nome: inputNome.value,
        email: inputEmail.value,
        cpf: inputCPF.value,
        senha: document.getElementById('senha')?.value || '',

      }),
    });

    if (!response.ok) {
        console.log('status:', response.status, await response.text());
        alert('Erro ao enviar a solicitação de cadastro.');
        return;
    }


    const usuario = await response.json();
    window.location.href = 'login.html';
    
  } catch (erro) {
    alert('Erro ao enviar a solicitação de cadastro.');;
  } 
});

