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
            SELECT
                f.id_filme,
                f.titulo,
                f.genero,
                f.classificacao,
                f.ano,
                f.duracao,
                f.sinopse,
                f.poster,
                f.audio,
                f.legenda,
                COUNT(i.id_compra) AS total_ingressos
            FROM filme f
            LEFT JOIN sessao s
                ON s.id_filme = f.id_filme
            LEFT JOIN ingresso i
                ON i.dia = s.dia
               AND i.horario = s.horario
               AND i.id_sala = s.id_sala
            GROUP BY
                f.id_filme, f.titulo, f.genero, f.classificacao,
                f.ano, f.duracao, f.sinopse, f.poster, f.audio, f.legenda
            ORDER BY
                total_ingressos DESC,
                f.ano DESC,
                f.titulo ASC
            LIMIT 10;
        """
        return self.db.execute_select_all(query)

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