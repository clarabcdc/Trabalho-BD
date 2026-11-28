from servicos.database.conector import DatabaseManager

class AssentoDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_assentos(self, id_sala, numero):
        query = """
                SELECT * FROM assento
                """
        coneccao = "WHERE"
        filtro = False

        if id_sala:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_sala = '{id_sala}'\n"
            filtro = True
        if numero:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} numero = '{numero}'\n"
            filtro = True
        
        
            
        return self.db.execute_select_all(query)



    def post_assentos(self, id_sala, numero):
        
        statement = f"""
            INSERT INTO assento (id_sala, numero)
            VALUES ({id_sala}, {numero})
        """
        return self.db.execute_statement(statement)


    def delete_assentos(self, id_sala, numero):
    
        statement = f"""
            DELETE FROM assento
            WHERE id_sala = {id_sala} AND numero = '{numero}'
        """
        return self.db.execute_statement(statement)

