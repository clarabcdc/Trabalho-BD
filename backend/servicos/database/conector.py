from typing import Any

import psycopg2
from psycopg2.extras import DictCursor
from flask import Flask, jsonify

class DatabaseManager:
    "Classe de Gerenciamento do database"

    def __init__(self) -> None:
        self.database_url = "postgresql://mundo_cinema_user:0oiXcZ0cYnmMZPgUTNkfMeM7xixldKBM@dpg-dc50i856e07s738v23f0-a.oregon-postgres.render.com/mundo_cinema"
        self._connect()

    def _connect(self) -> None:
        self.conn = psycopg2.connect(self.database_url)
        self.cursor = self.conn.cursor(cursor_factory=DictCursor)

    def _ensure_connection(self) -> None:
        """Reconecta automaticamente caso o Render tenha derrubado a conexo por ociosidade."""
        if self.conn.closed != 0:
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
            if self.conn.closed == 0:
                self.conn.rollback()
            return False

    def buscar(self, statement: str) -> list:
        "Usado para Buscar Tuplas"
        try:
            self.cursor.execute(statement)
            return self.cursor.fetchall()
        except:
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