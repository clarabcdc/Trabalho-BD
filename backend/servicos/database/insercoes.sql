-- ==========================================
-- 1. ENTIDADES INDEPENDENTES E HERANÇA
-- ==========================================

-- 10 pessoas (5 para clientes + 5 para funcionários, respeitando a especialização disjunta)
INSERT INTO pessoa (cpf, nome, email) VALUES
('111.111.111-11', 'Lucas Andrade', 'lucas.andrade@email.com'),
('222.222.222-22', 'Mariana Costa', 'mariana.costa@email.com'),
('333.333.333-33', 'Rafael Oliveira', 'rafael.oliveira@email.com'),
('444.444.444-44', 'Beatriz Santos', 'beatriz.santos@email.com'),
('555.555.555-55', 'Gabriel Almeida', 'gabriel.almeida@email.com'),
('666.666.666-66', 'Fernanda Lima', 'fernanda.lima@cinema.com'),
('777.777.777-77', 'Thiago Souza', 'thiago.souza@cinema.com'),
('888.888.888-88', 'Camila Rocha', 'camila.rocha@cinema.com'),
('999.999.999-99', 'Bruno Martins', 'bruno.martins@cinema.com'),
('000.000.000-00', 'Juliana Ferreira', 'juliana.ferreira@cinema.com');

-- 5 clubes (cod 1 a 5)
INSERT INTO clube (tipo) VALUES
('Pipoca Bronze'),
('Cine Prata'),
('VIP Ouro'),
('IMAX Platina'),
('Família Diamante');

-- 5 clientes (cada cod_clube é UNIQUE conforme sua definição de tabela)
INSERT INTO cliente (cpf, cod_clube, status_assinatura, data_ass) VALUES
('111.111.111-11', 1, 'Ativo', '2026-01-15'),
('222.222.222-22', 2, 'Ativo', '2026-02-10'),
('333.333.333-33', 3, 'Ativo', '2026-03-05'),
('444.444.444-44', 4, 'Inativo', '2025-11-20'),
('555.555.555-55', 5, 'Ativo', '2026-05-01');

-- 5 mensalidades (referenciando os clubes 1 a 5)
INSERT INTO mensalidade (cod_clube, mes, ano, valor) VALUES
(1, 10, 2026, 29.90),
(2, 10, 2026, 49.90),
(3, 10, 2026, 79.90),
(4, 10, 2026, 99.90),
(5, 10, 2026, 129.90);

-- ==========================================
-- 2. ESTRUTURA FÍSICA DO CINEMA E EQUIPE
-- ==========================================

-- 5 cinemas (id_cinema 1 a 5)
INSERT INTO cinema (nome, localizacao) VALUES
('BS Shopping Paulista','Avenida Paulista - São Paulo/SP'),
('BS Curitiba','Rua XV de Novembro - Curitiba/PR'),
('BS Barueiri','Alameda Rio Negro - Barueri/SP'),
('BS Shopping Tatuapé','Rua Domingos Agostim - Tatuapé/SP'),
('BS Fortaleza','Avenida Beira-Mar - Fortaleza/CE');

-- 5 funcionários (vinculados aos cinemas 1 a 5)
INSERT INTO funcionario (cpf, funcao, id_cinema) VALUES
('666.666.666-66', 'Gerente de Unidade', 1),
('777.777.777-77', 'Atendente de Bilheteria', 2),
('888.888.888-88', 'Operador de Projeção', 3),
('999.999.999-99', 'Atendente de Bomboniere', 4),
('000.000.000-00', 'Supervisor de Atendimento', 5);

-- 5 salas (id_sala 1 a 5)
INSERT INTO sala (num_assentos, formato_exibicao, id_cinema) VALUES
(50, '3D', 1),
(80, '2D', 2),
(60, '2D', 3),
(100, 'IMAX', 4),
(70, '3D', 5);

-- 10 assentos (distribuídos entre as salas 1 a 5 para bater com os ingressos abaixo)
INSERT INTO assento (id_sala, numero) VALUES
(1, 'A1'),
(1, 'A2'),
(2, 'B1'),
(2, 'B2'),
(3, 'C1'),
(3, 'C2'),
(4, 'D1'),
(4, 'D2'),
(5, 'E1'),
(5, 'E2');

-- ==========================================
-- 3. FILMES E SESSÕES
-- ==========================================

-- 7 filmes (id_filme 1 a 7)
INSERT INTO filme (titulo, genero, classificacao, ano, duracao, sinopse, poster, audio, legenda) VALUES
(
    'Jogos Vorazes: Amanhecer na Ceifa',
    'Ação/Aventura',
    '16+',
    2026,
    '2h 38m',
    'Na manhã da colheita dos 50º Jogos Vorazes, o medo toma conta dos distritos de Panem. Neste ano, em homenagem ao Massacre Quaternário, o dobro de tributos será arrancado de seus lares, incluindo o jovem Haymitch Abernathy.',
    'posters/jogos_vorazes_amanhecer_na_ceifa.jpg',
    'Inglês',
    'Português'
),
(
    'Vingadores: Ultimato',
    'Ação/Ficção Científica',
    '12+',
    2019,
    '3h 01m',
    'Após Thanos eliminar metade das criaturas vivas, os Vingadores restantes precisam lidar com a perda de amigos e entes queridos e encontrar uma maneira de reverter o estalo em uma batalha final.',
    'posters/vingadores_ultimato.jpg',
    'Inglês',
    'Português'
),
(
    'Se Beber, Não Case!',
    'Comédia',
    '16+',
    2009,
    '1h 40m',
    'Dois dias antes de seu casamento, Doug e três amigos vão de carro até Las Vegas para uma despedida de solteiro inesquecível. Na manhã seguinte, eles acordam sem lembrar de nada e percebem que o noivo desapareceu.',
    'posters/se_beber_nao_case.jpg',
    'Inglês',
    'Português'
),
(
    'Guerreiras Do K-POP',
    'Animação/Ação/Musical',
    '10+',
    2025,
    '1h 39m',
    'Quando não estão lotando estádios, as superestrelas do K-pop Rumi, Mira e Zoey usam suas identidades secretas como caçadoras de demônios para proteger seus fãs de uma ameaça sobrenatural.',
    'posters/guerreiras_do_kpop.jpg',
    'Inglês',
    'Português'
),
(
    'Minha Melhor Amiga',
    'Comédia/Drama',
    '12+',
    2015,
    '1h 52m',
    'Milly e Jess são melhores amigas desde a infância e sempre compartilharam tudo. A amizade das duas é colocada à prova quando Jess engravida e Milly descobre que está com uma doença grave.',
    'posters/minha_melhor_amiga.jpg',
    'Português',
    NULL
),
(
    'Entre Facas e Segredos',
    'Mistério/Comédia/Crime',
    '14+',
    2019,
    '2h 10m',
    'Quando o renomado romancista policial Harlan Thrombey é encontrado morto em sua propriedade logo após seu aniversário de 85 anos, o inquisitivo detetive Benoit Blanc é misteriosamente recrutado para investigar.',
    'posters/entre_facas_e_segredos.jpg',
    'Inglês',
    'Português'
),
(
    'O Jogo da Imitação',
    'Drama/Suspense/Biografia',
    '12+',
    2014,
    '1h 54m',
    'Durante a Segunda Guerra Mundial, o matemático britânico Alan Turing tenta quebrar o código Enigma alemão com a ajuda de outros criptógrafos enquanto lida com conflitos pessoais.',
    'posters/o_jogo_da_imitacao.jpg',
    'Inglês',
    'Português'
);

-- 5 sessões (nas salas 1 a 5)
INSERT INTO sessao (dia, horario, id_sala, id_filme) VALUES
('2026-11-28', '19:00:00', 1, 1),
('2026-11-28', '21:30:00', 2, 2),
('2026-11-29', '16:00:00', 3, 4),
('2026-11-29', '20:00:00', 4, 6),
('2026-11-30', '18:30:00', 5, 7);

-- ==========================================
-- 4. PEDIDOS, PAGAMENTOS, INGRESSOS E BOMBONIERE
-- ==========================================

-- 5 pagamentos
INSERT INTO pagamento (nf, data, hora, forma) VALUES
('NF-2026-0001', '2026-11-27', '14:10:00', 'Cartão de Crédito'),
('NF-2026-0002', '2026-11-27', '15:25:00', 'PIX'),
('NF-2026-0003', '2026-11-27', '16:40:00', 'Cartão de Débito'),
('NF-2026-0004', '2026-11-27', '18:05:00', 'PIX'),
('NF-2026-0005', '2026-11-27', '20:15:00', 'Cartão de Crédito');

-- 5 pedidos (id_compra 1 a 5; valor = soma dos ingressos + itens de bomboniere de cada pedido)
INSERT INTO pedido (valor, cpf_cliente, nf_pagamento) VALUES
(90.00, '111.111.111-11', 'NF-2026-0001'),
(57.00, '222.222.222-22', 'NF-2026-0002'),
(58.00, '333.333.333-33', 'NF-2026-0003'),
(78.00, '444.444.444-44', 'NF-2026-0004'),
(44.00, '555.555.555-55', 'NF-2026-0005');

-- 5 produtos de bomboniere (id_prod 1 a 5)
INSERT INTO produto_bomboniere (nome, valor) VALUES
('Pipoca Grande Manteiga', 28.00),
('Refrigerante 700ml', 16.00),
('Combo Casal (Pipoca G + 2 Refris)', 52.00),
('Nachos com Cheddar', 24.00),
('Chocolate M&Ms 120g', 14.00);

-- 5 itens incluídos nos pedidos
INSERT INTO pedido_produto (id_compra, id_prod, quantidade) VALUES
(1, 3, 1),  -- Pedido 1: 1x Combo Casal (52.00)
(2, 1, 1),  -- Pedido 2: 1x Pipoca Grande (28.00)
(3, 2, 2),  -- Pedido 3: 2x Refrigerante 700ml (32.00)
(4, 4, 1),  -- Pedido 4: 1x Nachos com Cheddar (24.00)
(5, 5, 1);  -- Pedido 5: 1x Chocolate M&Ms (14.00)

-- 6 ingressos (pelo menos 1 em cada pedido, respeitando sessao e assento da mesma sala)
INSERT INTO ingresso (preco, categoria, id_compra, dia, horario, id_sala, numero_assento) VALUES
(38.00, 'Inteira',   1, '2026-11-28', '19:00:00', 1, 'A1'),
(29.00, 'Meia',      2, '2026-11-28', '21:30:00', 2, 'B1'),
(26.00, 'Meia',      3, '2026-11-29', '16:00:00', 3, 'C1'),
(54.00, 'Inteira',   4, '2026-11-29', '20:00:00', 4, 'D1'),
(30.00, 'Inteira',   5, '2026-11-30', '18:30:00', 5, 'E1'),
(19.00, 'Meia-Clube', 1, '2026-11-28', '19:00:00', 1, 'A2');


INSERT INTO assento (id_sala, numero)
SELECT s.id_sala, f.letra || n.num
FROM (VALUES (1), (2), (3), (4), (5)) AS s(id_sala)
CROSS JOIN (VALUES ('A'), ('B'), ('C'), ('D'), ('E')) AS f(letra)
CROSS JOIN generate_series(1, 10) AS n(num)
ON CONFLICT (id_sala, numero) DO NOTHING;
