from servicos.database.conector import DatabaseManager

class SessaoDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_sessoes(self, dia, id_sala, id_filme):
        query = """
                SELECT * FROM sessao
                """
        coneccao = "WHERE"
        filtro = False

        if dia:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} dia = '{dia}'\n"
            filtro = True
        if id_sala:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_sala = '{id_sala}'\n"
            filtro = True
        if id_filme:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_filme = '{id_filme}'\n"
            filtro = True
        
        
            
        return DatabaseManager().buscar(query)


    def post_sessoes(self, dia, horario, id_sala, id_filme):
        
        statement = f"""
            INSERT INTO sessao (dia, horario, id_sala, id_filme)
            VALUES ('{dia}', '{horario}', {id_sala}, {id_filme})
        """

        return self.db.execute_statement(statement)


    def delete_sessoes(self, dia, horario, id_sala):
       
        statement = f"""
            DELETE FROM sessao
            WHERE dia = '{dia}' AND horario = '{horario}' AND id_sala = {id_sala}
        """

        return self.db.execute_statement(statement)

