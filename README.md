Criação do banco (até agora):

CREATE DATABASE IF NOT EXISTS cinema_db;
USE cinema_db;

CREATE TABLE filme (
    ID_filme INT PRIMARY KEY AUTO_INCREMENT,
    Titulo VARCHAR(150) NOT NULL,
    Genero VARCHAR(100) NOT NULL,
    Classificacao VARCHAR(10) NOT NULL,
    Ano INT NOT NULL,
    Duracao VARCHAR(20) NOT NULL,
    Sinopse TEXT NOT NULL,
    Poster VARCHAR(255) NOT NULL,
    Audio VARCHAR(50) NOT NULL,
    Legenda VARCHAR(50)
);

INSERT INTO filme (Titulo, Genero, Classificacao, Ano, Duracao, Sinopse, Poster, Audio, Legenda) VALUES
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


CREATE TABLE cinema( 
	ID_cinema SERIAL PRIMARY KEY,
	Localizacao VARCHAR(100) NOT NULL
);


INSERT INTO cinema (localizacao)
VALUES
    ('Avenida Paulista - São Paulo/SP'),
    ('Rua XV de Novembro - Curitiba/PR'),
	('Alameda Rio Negro - Barueri/SP'),
	('Rua Domingos Agostim - Tatuapé/SP'),
    ('Avenida Beira-Mar - Fortaleza/CE');


CREATE TABLE sala(
	id_sala INT PRIMARY KEY,
	num_assentos INT NOT NULL,
	formato_exibicao VARCHAR(10),
	id_cinema INT NOT NULL,
	FOREIGN KEY(id_cinema) REFERENCES cinema(id_cinema)
);

INSERT INTO sala (num_assentos, formato_exibicao, id_cinema)
VALUES (50, '3D', 1), (80, '2D', 2), (60, '2D', 3)


CREATE TABLE sessao ( 
	Dia DATE NOT NULL,
	Horario TIME NOT NULL,
	ID_filme INT NOT NULL,
	ID_sala INT NOT NULL,
	PRIMARY KEY(Dia, Horario, ID_sala),
	FOREIGN KEY(ID_filme) REFERENCES filme(id_filme),
	FOREIGN KEY(ID_sala) REFERENCES sala(id_sala)
);


