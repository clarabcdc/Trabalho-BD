from servicos.database.conector import DatabaseManager


class PagamentoDatabase():
    def __init__(self, db_provider=None) -> None:
        self.db = db_provider if db_provider else DatabaseManager()

    def get_pagamento(self, nf=None, data=None, hora=None, forma=None):
        query = """
                SELECT * FROM pagamento
                """
        coneccao = "WHERE"
        filtro = False

        if nf:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} nf = '{nf}'\n"
            filtro = True

        if data:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} data = '{data}'\n"
            filtro = True

        if hora:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} hora = '{hora}'\n"
            filtro = True

        if forma:
            if filtro:
                coneccao = "AND"
            query += f" {coneccao} forma = '{forma}'\n"
            filtro = True

        return DatabaseManager().buscar(query)

    def post_pagamento(self, nf, data, hora, forma):
        statement = f"""
            INSERT INTO pagamento (nf, data, hora, forma)
            VALUES ('{nf}', '{data}', '{hora}', '{forma}')
        """
        return self.db.execute_statement(statement)
    
    def post_finalizar_pagamento(self, cpf_cliente, valor_total, nf, data_pag, hora_pag, forma_pag, ingressos, produtos):
        statement = f"""
            INSERT INTO pagamento (nf, data, hora, forma)
            VALUES ('{nf}', '{data_pag}', '{hora_pag}', '{forma_pag}');
        """

        executa1 = self.db.execute_statement(statement)
        
        statement = f"""
            INSERT INTO pedido (valor, cpf_cliente, nf_pagamento)
            VALUES ({valor_total}, '{cpf_cliente}', '{nf}')
        """
        executa2 = self.db.execute_statement(statement)

        resultado = self.db.buscar(f"SELECT id_compra FROM pedido WHERE nf_pagamento = '{nf}'")
        id_compra = resultado[0][0]

        ValidaIngresso = True
        for ing in ingressos:
            preco = ing.get('preco')
            categoria = ing.get('categoria')
            dia = ing.get('dia')
            horario = ing.get('horario')
            id_sala = ing.get('id_sala')
            numero_assento = ing.get('numero_assento')
            cadastro1 = f"""
            INSERT INTO ingresso (preco, categoria, id_compra, dia, horario, id_sala, numero_assento)
            VALUES ({preco}, '{categoria}', {id_compra}, '{dia}', '{horario}', {id_sala}, '{numero_assento}')

            """
            if self.db.execute_statement(cadastro1) == False:
                ValidaIngresso = False

        validaPedido = True
        for prod in produtos:
            id_prod = prod.get('id_prod')
            quantidade = prod.get('quantidade')

            cadastro2 = f"""
                INSERT INTO pedido_produto (id_compra, id_prod, quantidade)
                VALUES ({id_compra}, {id_prod}, {quantidade})
            """

            if self.db.execute_statement(cadastro2) == False:
                validaPedido = False

        return executa1 and executa2 and validaPedido and ValidaIngresso 

    def delete_pagamento(self, nf):
        statement = f"""
            DELETE FROM pagamento
            WHERE nf = '{nf}'
        """
        return self.db.execute_statement(statement)