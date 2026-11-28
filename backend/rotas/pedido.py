from servicos.database.conector import DatabaseManager

class PedidoDatabase():
    def __init__(self, db_provider=None) -> None:
        # Se não vier um provider, cria um novo agora (evita conexões mortas)
        self.db = db_provider if db_provider else DatabaseManager()

    def get_pedido(self, id_compra = None, valor = None, cpf_cliente = None, nf_pagamento = None):
        query = """
                SELECT * FROM pedido
                """
        coneccao = "WHERE"
        filtro = False

        if id_compra:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} id_compra = '{id_compra}'\n"
            filtro = True

        if valor:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} valor = '{valor}'\n"
            filtro = True
        if cpf_cliente:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} cpg_cliente = '{cpf_cliente}'\n"
            filtro = True

        if nf_pagamento:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} cpg_cliente = '{cpf_cliente}'\n"
            filtro = True
        
            
        return DatabaseManager().buscar(query)


    def post_pedido(self, valor, cpf_cliente, nf_pagamento):
        
        statement = f"""
            INSERT INTO pedido (valor, cpf_cliente, nf_pagamento)
            VALUES ({valor}, {cpf_cliente}, {nf_pagamento})
        """

        return self.db.execute_statement(statement)


    def delete_pedido(self, id_produto):

       #como os deletes do clube estão cascade, vai deletar todas as mensalidades ligadas a ele.
        statement = f"""
            DELETE FROM pedido
            WHERE cod = {id_produto}
        """

        return self.db.execute_statement(statement)

    #=========================== Metodos das mensalidade (ENTIDADE FRACA) ==========================================

   