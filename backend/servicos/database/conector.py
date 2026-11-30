import os
from typing import Any

import psycopg2
from psycopg2.extras import DictCursor


class DatabaseManager:
    "Classe de Gerenciamento do database para PostgreSQL local"

    def __init__(self) -> None:
        self.local_config = {
            "host": os.getenv("LOCAL_DB_HOST", "localhost"),
            "port": int(os.getenv("LOCAL_DB_PORT", "5432")),
            "dbname": os.getenv("LOCAL_DB_NAME", "Trabalho BD"),  # NOME DO BANCO
            "user": os.getenv("LOCAL_DB_USER", "postgres"),        # SENHA USUARIO PADRAO
            "password": os.getenv("LOCAL_DB_PASSWORD", "Power!00"),   # SENHA DO SEU LOCALHOST
        }
        self._connect()

    def _connect(self) -> None:
        self.conn = psycopg2.connect(**self.local_config)
        self.cursor = self.conn.cursor(cursor_factory=DictCursor)
        print("Conectado ao banco de dados local (PostgreSQL).")

    def _ensure_connection(self) -> None:
        """Reconecta automaticamente caso a conexão tenha caído."""
        if not hasattr(self, "conn") or self.conn is None or self.conn.closed != 0:
            self._connect()

    def execute_statement(self, statement: str, params: tuple | None = None) -> bool:
        "Usado para Inserções, Deleções, Alter Tables"
        try:
            self._ensure_connection()
            self.cursor.execute(statement, params)
            self.conn.commit()
            return True
        except Exception as e:
            print(f"Erro no banco: {e}")
            if hasattr(self, "conn") and self.conn and self.conn.closed == 0:
                self.conn.rollback()
            return False

    def buscar(self, statement: str) -> list:
        "Usado para Buscar Tuplas"
        try:
            self._ensure_connection()
            self.cursor.execute(statement)
            return self.cursor.fetchall()
        except Exception:
            if hasattr(self, "conn") and self.conn and self.conn.closed == 0:
                self.conn.rollback()
            return []

    def execute_select_all(self, query: str, params: tuple | None = None) -> list[dict[str, Any]]:
        "Usado para SELECTS no geral"
        self._ensure_connection()
        self.cursor.execute(query, params)
        return [dict(item) for item in self.cursor.fetchall()]

    def execute_select_one(self, query: str, params: tuple | None = None) -> dict | None:
        "Usado para SELECT com apenas uma linha de resposta"
        self._ensure_connection()
        self.cursor.execute(query, params)
        query_result = self.cursor.fetchone()

        if not query_result:
            return None

        return dict(query_result)