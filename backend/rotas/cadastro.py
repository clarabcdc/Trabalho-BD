import re
from flask import Blueprint, jsonify, request
from servicos.cliente import ClienteDatabase
from servicos.funcionario import FuncionarioDatabase

cadastro_blueprint = Blueprint("cadastro", __name__)

@cadastro_blueprint.route("/cadastro", methods=["POST"])
def post_cadastro():
    dados = request.get_json()
    tipo = dados.get("tipo")
    nome = dados.get("nome", "").strip()
    email = dados.get("email", "").strip()
    cpf = re.sub(r"\D", "", dados.get("cpf", "")) #só numeros
    if len(cpf) != 11:
        return jsonify("erro: Insira um CPF válido"), 400


    if tipo == "funcionario":
        funcao = dados.get("funcao", "")
        filial = dados.get("id_cinema", "")
        ok = FuncionarioDatabase().post_funcionario(cpf, nome, email, funcao.strip(), filial)
        if not ok:
            return jsonify("Erro: não foi possível cadastrar"), 400
        return jsonify("Funcionário cadastrado"), 201

    if tipo == "cliente":
        ok = ClienteDatabase().post_cliente(cpf, nome, email)
        if not ok:
            return jsonify("erro: não foi possível cadastrar"), 400
        return jsonify("Cliente cadastrado"), 201

    return jsonify("Erro ao cadastrar"), 400