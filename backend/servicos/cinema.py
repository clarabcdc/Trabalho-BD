from servicos.database.conector import DatabaseManager

class CinemaDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_cinemas(self, localizacao):
        query = """
                SELECT * FROM cinema
                """
        coneccao = "WHERE"
        filtro = False

        if localizacao:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} LOWER(localizacao) LIKE '%{localizacao.lower()}%'\n"
            filtro = True
        
            
        return self.db.execute_select_all(query)

    def get_nome_cinemas(self):
            query = """
                    SELECT id_cinema, nome FROM cinema
                    ORDER BY nome
                    """
             
            return self.db.execute_select_all(query)



    def post_cinemas(self, localizacao):
        
        statement = f"""
            INSERT INTO cinema (localizacao)
            VALUES ('{localizacao}')
        """
        return self.db.execute_statement(statement)


    def delete_cinemas(self, id):
        if not id or not str(id).isdigit():
            return False

    
        statement = f"""
            DELETE FROM cinema
            WHERE id_cinema = {id}
        """
        return self.db.execute_statement(statement)