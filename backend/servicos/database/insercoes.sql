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
('000.000.000-00', 'Juliana Ferreira', 'juliana.ferreira@cinema.com'),
('158.813.998-69', 'Ricardo Mendes Tavares', 'ricardo.tavares@gmail.com'),
('879.730.911-41', 'Patrícia Nogueira Brito', 'patricia.brito@gmail.com'),
('707.536.455-68', 'Eduardo Vieira Moraes', 'eduardo.moraes@gmail.com'),
('151.884.472-94', 'Larissa Freitas Campos', 'larissa.campos@gmail.com'),
('055.761.698-71', 'Vinícius Teixeira Lopes', 'vinicius.lopes@gmail.com'),
('689.768.469-78', 'Aline Cardoso Pinheiro', 'aline.pinheiro@gmail.com'),
('809.320.819-67', 'Marcos Antônio Pacheco', 'marcos.pacheco@gmail.com'),
('273.177.848-64', 'Renata Duarte Azevedo', 'renata.azevedo@gmail.com'),
('887.663.440-02', 'Caio Barbosa Ramos', 'caio.ramos@gmail.com'),
('978.753.477-87', 'Juliana Pires Monteiro', 'juliana.monteiro@gmail.com'),
('680.457.178-47', 'Felipe Gonçalves Dias', 'felipe.dias@gmail.com'),
('267.147.513-62', 'Tatiana Bezerra Nunes', 'tatiana.nunes@gmail.com'),
('701.079.819-33', 'Rodrigo Carvalho Melo', 'rodrigo.melo@gmail.com'),
('190.845.205-99', 'Bianca Seabra Queiroz', 'bianca.queiroz@gmail.com'),
('728.379.298-41', 'André Luiz Fonseca', 'andre.fonseca@gmail.com'),
('622.948.662-83', 'Nicole Machado Lacerda', 'nicole.lacerda@gmail.com'),
('601.610.550-08', 'Gustavo Pereira Alencar', 'gustavo.alencar@gmail.com'),
('754.751.779-92', 'Priscila Moreira Vasconcelos', 'priscila.vasconcelos@gmail.com'),
('298.369.579-31', 'Leonardo Sampaio Rezende', 'leonardo.rezende@gmail.com'),
('860.320.807-37', 'Carolina Ribeiro Amaral', 'carolina.amaral@gmail.com'),
('028.382.226-46', 'Matheus Costa Figueiredo', 'matheus.figueiredo@gmail.com'),
('861.642.524-77', 'Vanessa Oliveira Prado', 'vanessa.prado@gmail.com'),
('647.258.771-88', 'Daniel Rocha Teixeira', 'daniel.teixeira@gmail.com'),
('413.301.756-82', 'Helena Lacerda Brandão', 'helena.brandao@gmail.com'),
('052.589.831-94', 'Igor Monteiro Viana', 'igor.viana@gmail.com'),
('893.949.482-14', 'Sabrina Torres Guimarães', 'sabrina.guimaraes@gmail.com'),
('162.105.218-54', 'Fábio Antunes Coutinho', 'fabio.coutinho@gmail.com'),
('914.524.410-64', 'Amanda Lobo Pimentel', 'amanda.pimentel@gmail.com'),
('600.130.411-89', 'Bruno Sales Carneiro', 'bruno.carneiro@gmail.com'),
('557.990.659-39', 'Lorena Batista Xavier', 'lorena.xavier@gmail.com'),
('761.584.645-06', 'Hugo Freire Medeiros', 'hugo.medeiros@gmail.com'),
('045.414.659-08', 'Gabriela Nascimento Leite', 'gabriela.leite@gmail.com'),
('538.012.911-02', 'Thiago Rangel Peixoto', 'thiago.peixoto@gmail.com'),
('859.406.925-66', 'Mirela Cunha Ferraz', 'mirela.ferraz@gmail.com'),
('636.322.808-86', 'Caio Mendonça Serra', 'caio.serra@gmail.com'),
('423.004.876-45', 'Isabela Farias Bastos', 'isabela.bastos@gmail.com'),
('291.280.845-85', 'Otávio Lemos Quintana', 'otavio.quintana@gmail.com'),
('003.703.826-53', 'Débora Vilela Cabral', 'debora.cabral@gmail.com'),
('845.355.778-79', 'Renan Tavares Pedrosa', 'renan.pedrosa@gmail.com'),
('432.627.058-60', 'Camila Portela Ayres', 'camila.ayres@gmail.com'),
('214.584.210-83', 'Wesley Garcia Amorim', 'wesley.amorim@gmail.com'),
('949.066.882-81', 'Natália Silveira Dantas', 'natalia.dantas@gmail.com'),
('126.584.409-32', 'Diego Fernandes Maia', 'diego.maia@gmail.com'),
('448.452.630-97', 'Paula Esteves Ferreira', 'paula.ferreira@gmail.com'),
('658.280.258-22', 'Marcelo Duarte Furtado', 'marcelo.furtado@gmail.com'),
('018.051.543-82', 'Letícia Nóbrega Assis', 'leticia.assis@gmail.com'),
('993.215.711-64', 'Ícaro Vasconcelos Lima', 'icaro.lima@gmail.com'),
('941.577.188-35', 'Jéssica Bandeira Moura', 'jessica.moura@gmail.com'),
('795.111.744-32', 'Gilberto Penna Santana', 'gilberto.santana@gmail.com'),
('568.855.765-23', 'Samara Brasil Coelho', 'samara.coelho@gmail.com');

-- 5 clubes (cod 1 a 5)
INSERT INTO clube (tipo) VALUES
('Big Basic'),
('Big Plus'),
('Big VIP');


-- 5 clientes (cada cod_clube é UNIQUE conforme sua definição de tabela)
INSERT INTO cliente (cpf, cod_clube, status_assinatura, data_ass) VALUES
('111.111.111-11', 1, 'Ativo', '2026-01-15'),
('222.222.222-22', 2, 'Ativo', '2026-02-10'),
('333.333.333-33', 3, 'Ativo', '2026-03-05'),
('444.444.444-44', 1, 'Inativo', '2025-11-20'),
('555.555.555-55', 1, 'Ativo', '2026-05-01'),
('158.813.998-69', 1, 'Ativo', '2025-12-15'),
('879.730.911-41', 2, 'Ativo', '2026-04-28'),
('707.536.455-68', 3, 'Ativo', '2026-06-25'),
('151.884.472-94', 3, 'Ativo', '2025-12-12'),
('055.761.698-71', 2, 'Inativo', '2026-07-27'),
('689.768.469-78', 1, 'Ativo', '2026-10-13'),
('809.320.819-67', 2, 'Ativo', '2025-07-05'),
('273.177.848-64', 3, 'Ativo', '2026-08-24'),
('887.663.440-02', 3, 'Ativo', '2026-10-22'),
('978.753.477-87', 2, 'Inativo', '2025-11-05'),
('680.457.178-47', 1, 'Ativo', '2026-07-09'),
('267.147.513-62', 3, 'Ativo', '2026-06-27'),
('701.079.819-33', 2, 'Ativo', '2025-06-11'),
('190.845.205-99', 2, 'Ativo', '2026-05-27'),
('728.379.298-41', 1, 'Inativo', '2026-08-09'),
('622.948.662-83', 3, 'Ativo', '2025-07-18'),
('601.610.550-08', 2, 'Ativo', '2026-05-08'),
('754.751.779-92', 3, 'Ativo', '2026-06-05'),
('298.369.579-31', 1, 'Ativo', '2025-10-25'),
('860.320.807-37', 2, 'Inativo', '2026-02-09'),
('028.382.226-46', 1, 'Ativo', '2026-05-19'),
('861.642.524-77', 3, 'Ativo', '2025-09-21'),
('647.258.771-88', 2, 'Ativo', '2026-07-13'),
('413.301.756-82', 2, 'Ativo', '2026-01-18'),
('052.589.831-94', 1, 'Inativo', '2025-11-11');

-- 5 mensalidades (referenciando os clubes 1 a 5)
INSERT INTO mensalidade (cod_clube, mes, ano, valor) VALUES
(1, 10, 2025, 19.90),
(1, 11, 2025, 19.90),
(1, 12, 2025, 19.90),
(1, 1, 2026, 19.90),
(1, 2, 2026, 19.90),
(1, 3, 2026, 19.90),
(1, 4, 2026, 19.90),
(1, 5, 2026, 19.90),
(1, 6, 2026, 19.90),
(1, 7, 2026, 19.90),
(1, 8, 2026, 19.90),
(1, 9, 2026, 19.90),
(1, 10, 2026, 19.90),
(1, 11, 2026, 19.90),
(1, 12, 2026, 19.90),
(2, 6, 2025, 39.90),
(2, 7, 2025, 39.90),
(2, 11, 2025, 39.90),
(2, 1, 2026, 39.90),
(2, 2, 2026, 39.90),
(2, 3, 2026, 39.90),
(2, 4, 2026, 39.90),
(2, 5, 2026, 39.90),
(2, 6, 2026, 39.90),
(2, 7, 2026, 39.90),
(2, 8, 2026, 39.90),
(2, 9, 2026, 39.90),
(2, 10, 2026, 39.90),
(2, 11, 2026, 39.90),
(2, 12, 2026, 39.90),
(3, 7, 2025, 69.90),
(3, 9, 2025, 69.90),
(3, 12, 2025, 69.90),
(3, 1, 2026, 69.90),
(3, 2, 2026, 69.90),
(3, 3, 2026, 69.90),
(3, 4, 2026, 69.90),
(3, 5, 2026, 69.90),
(3, 6, 2026, 69.90),
(3, 7, 2026, 69.90),
(3, 8, 2026, 69.90),
(3, 9, 2026, 69.90),
(3, 10, 2026, 69.90),
(3, 11, 2026, 69.90),
(3, 12, 2026, 69.90);
-- ==========================================
-- 2. ESTRUTURA FÍSICA DO CINEMA E EQUIPE
-- ==========================================

-- 5 cinemas (id_cinema 1 a 5)
INSERT INTO cinema (nome, localizacao) VALUES
('BS Shopping Paulista','Avenida Paulista - São Paulo/SP'),
('BS Curitiba','Rua XV de Novembro - Curitiba/PR'),
('BS Barueiri','Alameda Rio Negro - Barueri/SP'),
('BS Shopping Tatuapé','Rua Domingos Agostim - Tatuapé/SP'),
('BS Fortaleza','Avenida Beira-Mar - Fortaleza/CE'),
('BS Fortaleza','Avenida Beira-Mar - Fortaleza/CE'),
('BS Augusta', 'Rua Augusta, 2690 - São Paulo/SP'),
('BS Faria Lima', 'Avenida Brigadeiro Faria Lima, 3477 - São Paulo/SP'),
('BS Oscar Freire', 'Rua Oscar Freire, 379 - São Paulo/SP'),
('BS Consolação', 'Rua da Consolação, 2000 - São Paulo/SP'),
('BS Ipiranga', 'Avenida Ipiranga, 200 - São Paulo/SP'),
('BS Rio Branco', 'Avenida Rio Branco, 120 - Rio de Janeiro/RJ'),
('BS Atlântica', 'Avenida Atlântica, 2000 - Rio de Janeiro/RJ'),
('BS Visconde de Pirajá', 'Rua Visconde de Pirajá, 500 - Rio de Janeiro/RJ'),
('BS Afonso Pena', 'Avenida Afonso Pena, 1500 - Belo Horizonte/MG'),
('BS da Bahia', 'Rua da Bahia, 1000 - Belo Horizonte/MG'),
('BS Getúlio Vargas', 'Avenida Getúlio Vargas, 1400 - Belo Horizonte/MG'),
('BS Tancredo Neves', 'Avenida Tancredo Neves, 1000 - Salvador/BA'),
('BS Boa Viagem', 'Avenida Boa Viagem, 1000 - Recife/PE'),
('BS Borges de Medeiros', 'Avenida Borges de Medeiros, 1500 - Porto Alegre/RS'),
('BS Sete de Setembro', 'Avenida Sete de Setembro, 2000 - Curitiba/PR'),
('BS Eduardo Ribeiro', 'Avenida Eduardo Ribeiro, 500 - Manaus/AM'),
('BS Almirante Barroso', 'Avenida Almirante Barroso, 1000 - Belém/PA'),
('BS Avenida Goiás', 'Avenida Goiás, 1000 - Goiânia/GO'),
('BS 14 de Julho', 'Rua 14 de Julho, 1000 - Campo Grande/MS'),
('BS Dom Luís', 'Avenida Dom Luís, 1000 - Fortaleza/CE'),
('BS Beira-Mar Norte', 'Avenida Beira-Mar Norte, 1000 - Florianópolis/SC'),
('BS Miguel Sutil', 'Avenida Miguel Sutil, 8000 - Cuiabá/MT'),
('BS Paulo VI', 'Avenida Paulo VI, 200 - Teresina/PI'),
('BS Presidente Vargas', 'Avenida Presidente Vargas, 1500 - Belém/PA'),
('BS Joaquim Nabuco', 'Rua Joaquim Nabuco, 200 - Recife/PE');

-- 5 funcionários (vinculados aos cinemas 1 a 5)
INSERT INTO funcionario (cpf, funcao, id_cinema) VALUES
('666.666.666-66', 'Gerente de Unidade', 1),
('777.777.777-77', 'Atendente de Bilheteria', 2),
('888.888.888-88', 'Operador de Projeção', 3),
('999.999.999-99', 'Atendente de Bomboniere', 4),
('000.000.000-00', 'Supervisor de Atendimento', 5),
('893.949.482-14', 'Gerente de Unidade', 6),
('162.105.218-54', 'Atendente de Bilheteria', 7),
('914.524.410-64', 'Operador de Projeção', 8),
('600.130.411-89', 'Atendente de Bomboniere', 9),
('557.990.659-39', 'Supervisor de Atendimento', 10),
('761.584.645-06', 'Gerente de Unidade', 11),
('045.414.659-08', 'Atendente de Bilheteria', 12),
('538.012.911-02', 'Operador de Projeção', 13),
('859.406.925-66', 'Atendente de Bomboniere', 14),
('636.322.808-86', 'Supervisor de Atendimento', 15),
('423.004.876-45', 'Gerente de Unidade', 16),
('291.280.845-85', 'Atendente de Bilheteria', 17),
('003.703.826-53', 'Operador de Projeção', 18),
('845.355.778-79', 'Atendente de Bomboniere', 19),
('432.627.058-60', 'Supervisor de Atendimento', 20),
('214.584.210-83', 'Gerente de Unidade', 21),
('949.066.882-81', 'Atendente de Bilheteria', 22),
('126.584.409-32', 'Operador de Projeção', 23),
('448.452.630-97', 'Atendente de Bomboniere', 24),
('658.280.258-22', 'Supervisor de Atendimento', 25),
('018.051.543-82', 'Gerente de Unidade', 26),
('993.215.711-64', 'Atendente de Bilheteria', 27),
('941.577.188-35', 'Operador de Projeção', 28),
('795.111.744-32', 'Atendente de Bomboniere', 29),
('568.855.765-23', 'Supervisor de Atendimento', 30);

-- 5 salas (id_sala 1 a 5)
INSERT INTO sala (num_assentos, formato_exibicao, id_cinema) VALUES
(30, '3D', 1),
(30, '2D', 2),
(30, '2D', 3),
(30, 'VIP', 4),
(30, '3D', 5),
(30, '2D', 6),
(30, '3D', 7),
(30, 'VIP', 8),
(30, '2D', 9),
(30, '3D', 10),
(30, 'VIP', 11),
(30, '2D', 12),
(30, '3D', 13),
(30, 'VIP', 14),
(30, '2D', 15),
(30, '3D', 16),
(30, 'VIP', 17),
(30, '2D', 18),
(30, '3D', 19),
(30, 'VIP', 20),
(30, '2D', 21),
(30, '3D', 22),
(30, 'VIP', 23),
(30, '2D', 24),
(30, '3D', 25),
(30, 'VIP', 26),
(30, '2D', 27),
(30, '3D', 28),
(30, 'VIP', 29),
(30, '2D', 30);

-- 10 assentos (distribuídos entre as salas 1 a 5 para bater com os ingressos abaixo)
INSERT INTO assento (id_sala, numero)
SELECT s.id_sala, f.letra || n.num
FROM sala s
CROSS JOIN (VALUES ('A'), ('B'), ('C'), ('D'), ('E')) AS f(letra)
CROSS JOIN generate_series(1, 10) AS n(num)
ON CONFLICT (id_sala, numero) DO NOTHING;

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
),
('Interestelar', 'Ficção Científica/Drama', '12+', 2014, '2h 49m', 'Um grupo de exploradores atravessa um buraco de minhoca em busca de um novo lar para a humanidade, enquanto a Terra enfrenta o colapso ambiental.', 'posters/interestelar.jpg', 'Inglês', 'Português'),
('A Origem', 'Ação/Ficção Científica', '14+', 2010, '2h 28m', 'Um ladrão especializado em invadir sonhos recebe a missão inversa: plantar uma ideia na mente de um herdeiro.', 'posters/a_origem.jpg', 'Inglês', 'Português'),
('Clube da Luta', 'Drama/Suspense', '18+', 1999, '2h 19m', 'Um funcionário insone conhece um vendedor de sabonetes e juntos criam um clube secreto de luta clandestina.', 'posters/clube_da_luta.jpg', 'Inglês', 'Português'),
('O Poderoso Chefão', 'Drama/Crime', '16+', 1972, '2h 55m', 'A saga da família Corleone, uma das mais poderosas de Nova York, e a passagem de poder entre pai e filho.', 'posters/o_poderoso_chefao.jpg', 'Inglês', 'Português'),
('Pulp Fiction: Tempo de Violência', 'Crime/Drama', '18+', 1994, '2h 34m', 'Histórias de criminosos de Los Angeles se entrelaçam em uma série de encontros violentos e inesperados.', 'posters/pulp_fiction_tempo_de_violencia.jpg', 'Inglês', 'Português'),
('Forrest Gump: O Contador de Histórias', 'Drama/Romance', '12+', 1994, '2h 22m', 'Um homem de boa índole atravessa décadas da história americana, vivendo episódios marcantes ao lado da mesma amiga.', 'posters/forrest_gump_o_contador_de_historias.jpg', 'Inglês', 'Português'),
('Titanic', 'Romance/Drama', '12+', 1997, '3h 14m', 'Em sua viagem inaugural, o transatlântico Titanic colide com um iceberg, e um romance nasce entre passageiros de classes diferentes.', 'posters/titanic.jpg', 'Inglês', 'Português'),
('Avatar', 'Ficção Científica/Aventura', '12+', 2009, '2h 42m', 'Um ex-fuzileiro é enviado a Pandora e se envolve com o povo nativo do planeta, dividido entre dois mundos.', 'posters/avatar.jpg', 'Inglês', 'Português'),
('Toy Story', 'Animação/Aventura', 'Livre', 1995, '1h 21m', 'Brinquedos de um menino ganham vida e precisam lidar com a chegada de um novo brinquedo que ameaça seu lugar.', 'posters/toy_story.jpg', 'Inglês', 'Português'),
('Divertida Mente', 'Animação/Comédia', 'Livre', 2015, '1h 35m', 'As emoções que vivem na mente de uma menina tentam guiá-la durante a mudança para uma nova cidade.', 'posters/divertida_mente.jpg', 'Inglês', 'Português'),
('Homem-Aranha: Sem Volta Para Casa', 'Ação/Aventura', '12+', 2021, '2h 28m', 'Após sua identidade ser revelada, Peter Parker pede ajuda ao Doutor Estranho, e o feitiço sai do controle.', 'posters/homem_aranha_sem_volta_para_casa.jpg', 'Inglês', 'Português'),
('Oppenheimer', 'Drama/Histórico', '16+', 2023, '3h 00m', 'A trajetória do físico que liderou o desenvolvimento da bomba atômica durante a Segunda Guerra Mundial.', 'posters/oppenheimer.jpg', 'Inglês', 'Português'),
('Barbie', 'Comédia/Fantasia', '12+', 2023, '1h 54m', 'A boneca mais famosa do mundo deixa a Barbieland perfeita e parte para o mundo real em busca de respostas.', 'posters/barbie.jpg', 'Inglês', 'Português'),
('Parasita', 'Suspense/Drama', '16+', 2019, '2h 12m', 'Uma família pobre se infiltra, uma a uma, na vida de uma família rica, até que um segredo muda tudo.', 'posters/parasita.jpg', 'Coreano', 'Português'),
('Cidade de Deus', 'Drama/Crime', '16+', 2002, '2h 10m', 'Na Cidade de Deus, no Rio de Janeiro dos anos 1960 a 1980, dois jovens seguem caminhos opostos no crime.', 'posters/cidade_de_deus.jpg', 'Português', NULL),
('Tropa de Elite', 'Ação/Drama', '18+', 2007, '1h 55m', 'Um capitão da Polícia Militar do Rio de Janeiro enfrenta o dilema de treinar o próprio substituto.', 'posters/tropa_de_elite.jpg', 'Português', NULL),
('Gladiador', 'Ação/Drama', '16+', 2000, '2h 35m', 'Um general romano traído é reduzido a escravo e se torna gladiador para vingar a família.', 'posters/gladiador.jpg', 'Inglês', 'Português'),
('O Rei Leão', 'Animação/Musical', 'Livre', 1994, '1h 28m', 'Simba, herdeiro do trono das Terras do Reino, precisa enfrentar o passado e reclamar seu lugar.', 'posters/o_rei_leao.jpg', 'Inglês', 'Português'),
('Jurassic Park: Parque dos Dinossauros', 'Aventura/Ficção Científica', '12+', 1993, '2h 07m', 'Um parque temático com dinossauros clonados sai do controle e seus visitantes precisam sobreviver.', 'posters/jurassic_park_parque_dos_dinossauros.jpg', 'Inglês', 'Português'),
('Matrix', 'Ação/Ficção Científica', '14+', 1999, '2h 16m', 'Um programador descobre que a realidade é uma simulação e se junta a rebeldes para lutar contra as máquinas.', 'posters/matrix.jpg', 'Inglês', 'Português'),
('Coringa', 'Drama/Suspense', '16+', 2019, '2h 02m', 'Um comediante fracassado de Gotham City percorre um caminho de desilusão que o transforma em vilão.', 'posters/coringa.jpg', 'Inglês', 'Português'),
('Duna', 'Ficção Científica/Aventura', '12+', 2021, '2h 35m', 'O jovem Paul Atreides é enviado ao planeta árido Arrakis, onde a especiaria define o poder político.', 'posters/duna.jpg', 'Inglês', 'Português'),
('Top Gun: Maverick', 'Ação/Drama', '12+', 2022, '2h 11m', 'O piloto Pete Mitchell volta à Escola de Caça da Marinha para formar uma equipe para uma missão perigosa.', 'posters/top_gun_maverick.jpg', 'Inglês', 'Português');

-- 5 sessões (nas salas 1 a 5)
INSERT INTO sessao (dia, horario, id_sala, id_filme) VALUES
('2026-11-28', '19:00:00', 36, 1),
('2026-11-28', '21:30:00', 37, 2),
('2026-11-29', '16:00:00', 38, 4),
('2026-11-29', '20:00:00', 39, 6),
('2026-11-30', '18:30:00', 40, 7),
('2026-12-01', '19:00:00', 6, 1),
('2026-12-02', '21:30:00', 7, 2),
('2026-12-03', '14:00:00', 8, 3),
('2026-12-04', '16:30:00', 9, 4),
('2026-12-05', '19:00:00', 10, 5),
('2026-12-06', '21:30:00', 11, 6),
('2026-12-01', '14:00:00', 12, 7),
('2026-12-02', '16:30:00', 13, 8),
('2026-12-03', '19:00:00', 14, 9),
('2026-12-04', '21:30:00', 15, 10),
('2026-12-05', '14:00:00', 16, 11),
('2026-12-06', '16:30:00', 17, 12),
('2026-12-01', '19:00:00', 18, 13),
('2026-12-02', '21:30:00', 19, 14),
('2026-12-03', '14:00:00', 20, 15),
('2026-12-04', '16:30:00', 21, 16),
('2026-12-05', '19:00:00', 22, 17),
('2026-12-06', '21:30:00', 23, 18),
('2026-12-01', '14:00:00', 24, 19),
('2026-12-02', '16:30:00', 25, 20),
('2026-12-03', '19:00:00', 26, 21),
('2026-12-04', '21:30:00', 27, 22),
('2026-12-05', '14:00:00', 28, 23),
('2026-12-06', '16:30:00', 29, 24),
('2026-12-01', '19:00:00', 30, 25);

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
('Chocolate M&Ms 120g', 14.00),
('Pipoca Média Caramelo', 26.00),
('Pipoca Média Doce', 24.00),
('Refrigerante Coca-Cola 500ml', 14.00),
('Água Mineral 500ml', 8.00),
('Suco de Laranja Natural 300ml', 13.00),
('Chocolate Kit Kat', 9.00),
('Bala de Goma Haribo Ursinhos 100g', 12.00),
('Hot Dog Tradicional', 18.00),
('Batata Frita Individual', 19.00),
('Sorvete Casquinha Chocolate', 11.00),
('Cerveja Heineken Long Neck', 16.00),
('Nuggets de Frango com 6 unidades', 22.00),
('Churros com Doce de Leite', 17.00),
('Brownie de Chocolate', 15.00),
('Bombom Sonho de Valsa 1un', 6.00),
('Pão de Queijo com 3 unidades', 12.00),
('Chá Gelado Pêssego 500ml', 10.00),
('Água com Gás 500ml', 8.50),
('Balde de Pipoca Grande Caramelo', 38.00),
('Gummy Ursinhos 100g', 12.00),
('Mini Chocolate Lacta', 7.00),
('Sanduíche Natural de Frango', 19.00),
('Sorvete Sundae Chocolate', 14.00),
('Refrigerante Guaraná Antarctica 500ml', 13.00),
('Pipoca Gourmet Queijo Cheddar', 28.00);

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


