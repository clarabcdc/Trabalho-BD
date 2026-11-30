from flask import Blueprint, jsonify, request, json, Response
from servicos.funcionario import FuncionarioDatabase

# Agrupa as rotas de funcionário para registrar
funcionario_blueprint = Blueprint("funcionario", __name__)


@funcionario_blueprint.route("/funcionario", methods=["GET"])
def get_funcionarios():
    # Lê filtros opcionais da URL (ex.: /funcionario?id_cinema=2); vazios significam sem filtro
    cpf = request.args.get("cpf", "")
    id_cinema = request.args.get("id_cinema", "")
    tuplas = FuncionarioDatabase().get_funcionarios(cpf, id_cinema)

    # default=str evita erro ao converter datas ou outros tipos para JSON
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@funcionario_blueprint.route("/funcionario", methods=["POST"])
def post_funcionario():
    dados = request.get_json(silent=True) or {}
    cpf = dados.get("cpf")
    nome = dados.get("nome")
    email = dados.get("email")
    funcao = dados.get("funcao")
    id_cinema = dados.get("id_cinema")

    if not all([cpf, nome, email, funcao, id_cinema]):
        return jsonify("erro: cpf, nome, email, funcao e id_cinema são obrigatórios"), 400

    ok = FuncionarioDatabase().post_funcionario(
        cpf, nome, email, funcao, id_cinema
    )

    if not ok:
        return jsonify("erro: não foi possível cadastrar (CPF/e-mail já existe, é cliente ou cinema inválido)"), 400
    return jsonify("Funcionário cadastrado"), 201


@funcionario_blueprint.route("/funcionario", methods=["PUT"])
def put_funcionario():
    # Lê CPF, nova função e novo cinema no JSON para atualizar o cadastro
    dados = request.get_json()
    ok = FuncionarioDatabase().put_funcionario(
        dados.get("cpf"), dados.get("funcao"), dados.get("id_cinema")
    )

    if not ok:
        return jsonify("erro: não foi possível atualizar"), 400
    return jsonify("Funcionário atualizado"), 200


@funcionario_blueprint.route("/funcionario", methods=["DELETE"])
def delete_funcionario():
    # Pega o CPF na URL (ex.: /funcionario?cpf=12345678900) para remover o funcionário
    cpf = request.args.get("cpf")
    if not FuncionarioDatabase().delete_funcionario(cpf):
        return jsonify("erro: Funcionário não encontrado"), 404
    return jsonify("Funcionário removido"), 200