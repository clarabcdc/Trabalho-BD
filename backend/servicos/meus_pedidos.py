from servicos.database.conector import DatabaseManager

class MeusPedidosDatabase():

    def __init__(self, db_provider=None) -> None:
        self.db = db_provider if db_provider else DatabaseManager()

    def get_cpf_por_email(self, email):
        pessoa = self.db.execute_select_one(
            "SELECT cpf FROM pessoa WHERE LOWER(email) = LOWER(%s)", (email,)
        )
        return pessoa["cpf"] if pessoa else None



    def get_assinatura(self, cpf):
        return self.db.execute_select_one(
            """
            SELECT cl.tipo AS clube, a.status_assinatura, a.data_ass,
                   (SELECT m.valor FROM mensalidade m, assinatura a
                    WHERE m.cod_clube = a.cod_clube
                      AND m.mes = EXTRACT(month FROM CURRENT_DATE)
                      AND m.ano = EXTRACT(year FROM CURRENT_DATE)) AS mensalidade_atual
            FROM cliente c
            LEFT JOIN assinatura a ON a.cpf = c.cpf
            LEFT JOIN clube cl ON cl.cod = a.cod_clube
            WHERE c.cpf = %s
            """, (cpf,))

    def get_ingressos(self, cpf):
        return self.db.execute_select_all(
            """
            SELECT i.id_ingresso, i.dia, i.horario, i.numero_assento, i.categoria, i.preco,
                   f.titulo, s.formato_exibicao, c.nome AS cinema
            FROM ingresso i
            JOIN pedido p ON p.id_compra = i.id_compra
            JOIN sala s ON s.id_sala = i.id_sala
            JOIN cinema c ON c.id_cinema = s.id_cinema
            JOIN sessao se ON se.dia = i.dia AND se.horario = i.horario AND se.id_sala = i.id_sala
            JOIN filme f ON f.id_filme = se.id_filme
            WHERE p.cpf_cliente = %s
            ORDER BY i.dia, i.horario
            """, (cpf,))

    def remover_ingresso(self, id_ingresso, cpf):
        self.db._ensure_connection()
        cur = self.db.cursor
        cur.execute(
            """
            DELETE FROM ingresso i
            USING pedido p
            WHERE i.id_compra = p.id_compra AND p.cpf_cliente = %s AND i.id_ingresso = %s
            """, (cpf, id_ingresso))
        apagados = cur.rowcount
        self.db.conn.commit()
        return apagados > 0
