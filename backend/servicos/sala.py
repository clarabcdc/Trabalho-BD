from servicos.database.conector import DatabaseManager

class SalaDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_salas(self, formato_exibicao, id_cinema):
        query = """
                SELECT * FROM sala
                """
        coneccao = "WHERE"
        filtro = False

        if formato_exibicao:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} formato_exibicao = '{formato_exibicao}'\n"
            filtro = True
        if id_cinema:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_cinema = '{id_cinema}'\n"
            filtro = True
        
        
            
        return self.db.execute_select_all(query)



    def post_salas(self, num_assentos, formato_exibicao, id_cinema):
        
        statement = f"""
            INSERT INTO sala (num_assentos, formato_exibicao, id_cinema)
            VALUES ('{num_assentos}', '{formato_exibicao}', '{id_cinema}')
        """
        return self.db.execute_statement(statement)


    def delete_salas(self, id):
        if not id or not str(id).isdigit():
            return False

    
        statement = f"""
            DELETE FROM sala
            WHERE id_sala = {id}
        """
        return self.db.execute_statement(statement)

