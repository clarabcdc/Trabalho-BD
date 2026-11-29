from servicos.database.conector import DatabaseManager

class FilmesDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_filmes(self, titulo, genero, classificacao, formato_exibicao, localizacao):
        query = """
                SELECT DISTINCT F.*
                FROM filme F
                LEFT JOIN sessao Se ON Se.id_filme = F.id_filme
                LEFT JOIN sala Sa ON Se.id_sala = Sa.id_sala
                LEFT JOIN cinema C ON Sa.id_cinema = C.id_cinema
                """
        coneccao = "WHERE"
        filtro = False

        if titulo:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(Titulo) = '{titulo.lower()}'\n"
            filtro = True
        if genero:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(Genero) LIKE '%{genero.lower()}%'\n"
            filtro = True
        if classificacao:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} Classificacao = '{classificacao}'\n"
            filtro = True
        if formato_exibicao:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} formato_exibicao = '{formato_exibicao}'\n"
            filtro = True
        if localizacao:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} localizacao = '{localizacao}'\n"
            filtro = True

        return self.db.execute_select_all(query)

    def get_filmes_em_alta(self):
        query = """
            SELECT f.id_filme, f.titulo, f.genero, f.poster, COUNT(i.id_compra) AS total_ingressos
            FROM filme f
            LEFT JOIN sessao s
                ON s.id_filme = f.id_filme
            LEFT JOIN ingresso i
                ON i.dia = s.dia
               AND i.horario = s.horario
               AND i.id_sala = s.id_sala
            GROUP BY f.id_filme
            ORDER BY total_ingressos DESC, f.ano DESC, f.titulo ASC
            LIMIT 10;
        """
        return self.db.execute_select_all(query)

    def get_filmes_em_cartaz_filial(self, id_cinema, data_inicio, data_fim):
        query = """
            SELECT f.id_filme, f.titulo, f.genero, f.classificacao, f.ano, f.duracao, f.poster, f.audio, f.legenda, COUNT(*) AS total_sessoes,
                STRING_AGG(DISTINCT COALESCE(sa.formato_exibicao, '2D'), ', ') AS formatos, 
                STRING_AGG(
                    DISTINCT TO_CHAR(se.dia, 'YYYY-MM-DD'), ',' ORDER BY TO_CHAR(se.dia, 'YYYY-MM-DD')) AS dias_sessoes
            FROM filme f
            INNER JOIN sessao se
                ON se.id_filme = f.id_filme
            INNER JOIN sala sa
                ON sa.id_sala = se.id_sala
            WHERE sa.id_cinema = %s
              AND se.dia BETWEEN %s AND %s
            GROUP BY f.id_filme
            ORDER BY total_sessoes DESC, f.titulo ASC;
        """
        return self.db.execute_select_all(query, (id_cinema, data_inicio, data_fim))

    # COALESCE: retorna o primeiro valor não nulo e coloca um valor padrão para os nulos
    def get_vendas_ingressos_filial(self, id_cinema, data_inicio, data_fim):
        query = """
            SELECT COALESCE(i.categoria, 'Não informada') AS categoria, COUNT(i.id_ingresso) AS quantidade, COALESCE(SUM(i.preco), 0) AS valor_total
            FROM ingresso i
            INNER JOIN sala sa
                ON sa.id_sala = i.id_sala
            LEFT JOIN pedido p
                ON p.id_compra = i.id_compra
            LEFT JOIN pagamento pag
                ON pag.nf = p.nf_pagamento
            WHERE sa.id_cinema = %s
              AND COALESCE(pag.data, i.dia) BETWEEN %s AND %s
            GROUP BY COALESCE(i.categoria, 'Não informada')
            ORDER BY valor_total DESC, quantidade DESC;
        """
        return self.db.execute_select_all(query, (id_cinema, data_inicio, data_fim))


    def get_vendas_ingressos_filme(self, id_cinema, id_filme, data_inicio, data_fim):
        query = """
            SELECT COALESCE(i.categoria, 'Não informada') AS categoria, COUNT(i.id_ingresso) AS quantidade, COALESCE(SUM(i.preco), 0) AS valor_total
            FROM ingresso i
            INNER JOIN sessao se
                ON se.id_sala = i.id_sala
               AND se.dia = i.dia
               AND se.horario = i.horario
            INNER JOIN sala sa
                ON sa.id_sala = se.id_sala
            LEFT JOIN pedido p
                ON p.id_compra = i.id_compra
            LEFT JOIN pagamento pag
                ON pag.nf = p.nf_pagamento
            WHERE sa.id_cinema = %s
              AND se.id_filme = %s
              AND COALESCE(pag.data, i.dia) BETWEEN %s AND %s
            GROUP BY COALESCE(i.categoria, 'Não informada')
            ORDER BY quantidade DESC, valor_total DESC;
        """
        return self.db.execute_select_all(
            query, (id_cinema, id_filme, data_inicio, data_fim)
        )
    

    def post_filmes(self, titulo, genero, classificacao, ano, duracao, sinopse, poster, audio, legenda):
        statement = f"""
            INSERT INTO filme (titulo, genero, classificacao, ano, duracao, sinopse, poster, audio, legenda)
            VALUES ('{titulo}', '{genero}', '{classificacao}', {ano}, '{duracao}', '{sinopse}', '{poster}', '{audio}', '{legenda}')
        """
        return self.db.execute_statement(statement)

    def delete_filmes(self, id):
        if not id or not str(id).isdigit():
            return False

        statement = f"""
            DELETE FROM filme
            WHERE id_filme = {id}
        """
        return self.db.execute_statement(statement)