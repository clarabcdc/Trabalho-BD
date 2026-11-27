from servicos.database.conector import DatabaseManager

class FilmesDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_filmes(self, titulo, genero, classificacao):
        query = """
                SELECT * FROM filme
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

