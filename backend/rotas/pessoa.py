from flask import Blueprint, jsonify, request, json, Response
from servicos.pessoa import PessoaDatabase

# Agrupa as rotas de pessoa para registrar no app principal do Flask
pessoa_blueprint = Blueprint("pessoa", __name__)


@pessoa_blueprint.route("/pessoa", methods=["GET"])
def get_pessoas():
    # Lê os filtros da URL (ex.: /pessoa?nome=ana); se não vierem, ficam vazios
    cpf = request.args.get("cpf", "")
    nome = request.args.get("nome", "")
    tuplas = PessoaDatabase().get_pessoas(cpf, nome)

    # Usa default=str para evitar erro ao converter datas ou outros tipos em JSON
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@pessoa_blueprint.route("/pessoa", methods=["PUT"])
def put_pessoa():
    # Pega os dados enviados no corpo da requisição em JSON
    dados = request.get_json()
    ok = PessoaDatabase().put_pessoa(dados.get("cpf"), dados.get("nome"), dados.get("email"))

    if not ok:
        return jsonify("erro: não foi possível atualizar a pessoa"), 400
    return jsonify("Pessoa atualizada"), 200


@pessoa_blueprint.route("/pessoa", methods=["DELETE"])
def delete_pessoa():
    # Pega o CPF passado na query string (ex.: /pessoa?cpf=12345678900)
    cpf = request.args.get("cpf")
    if not PessoaDatabase().delete_pessoa(cpf):
        return jsonify("erro: Pessoa não encontrada"), 404
    return jsonify("Pessoa removida"), 200