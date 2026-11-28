from flask import Blueprint, jsonify, request, json, Response
from servicos.clube import ClubeDatabase

clube_blueprint = Blueprint("clube", __name__)

# ==================== ROTAS DO CLUBE ====================

@clube_blueprint.route("/clube", methods=["GET"])
def get_clubes():
    cod = request.args.get("cod", "")
    tipo = request.args.get("tipo", "")
    tuplas = ClubeDatabase().get_clubes(cod, tipo)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@clube_blueprint.route("/clube", methods=["POST"])
def post_clube():
    dados = request.get_json()
    tipo = dados.get("tipo")

    ClubeDatabase().post_clube(tipo)

    return jsonify("Clube adicionado"), 201


@clube_blueprint.route("/clube", methods=["DELETE"])
def delete_clube():
    cod = request.args.get("cod")
    deletou = ClubeDatabase().delete_clube(cod)
    if not deletou:
        return jsonify("erro: Clube não encontrado"), 404
    return jsonify("Clube removido"), 200


# ==================== ROTAS DA MENSALIDADE ====================

@clube_blueprint.route("/clube/mensalidade", methods=["GET"])
def get_mensalidades():
    cod_clube = request.args.get("cod_clube", "")
    mes = request.args.get("mes", "")
    ano = request.args.get("ano", "")
    tuplas = ClubeDatabase().get_mensalidade(cod_clube, mes, ano)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@clube_blueprint.route("/clube/mensalidade", methods=["POST"])
def post_mensalidade():
    dados = request.get_json()
    cod_clube = dados.get("cod_clube")
    mes = dados.get("mes")
    ano = dados.get("ano")
    valor = dados.get("valor")

    ClubeDatabase().post_mensalidade(cod_clube, mes, ano, valor)

    return jsonify("Mensalidade adicionada"), 201


@clube_blueprint.route("/clube/mensalidade", methods=["PUT"])
def put_mensalidade():
    dados = request.get_json()
    cod_clube = dados.get("cod_clube")
    mes = dados.get("mes")
    ano = dados.get("ano")
    valor = dados.get("valor")

    atualizou = ClubeDatabase().put_mensalidade(cod_clube, mes, ano, valor)
    if not atualizou:
        return jsonify("erro: Mensalidade não encontrada"), 404
    return jsonify("Mensalidade atualizada"), 200


@clube_blueprint.route("/clube/mensalidade", methods=["DELETE"])
def delete_mensalidade():
    cod_clube = request.args.get("cod_clube")
    mes = request.args.get("mes")
    ano = request.args.get("ano")

    deletou = ClubeDatabase().delete_mensalidade(cod_clube, mes, ano)
    if not deletou:
        return jsonify("erro: Mensalidade não encontrada"), 404
    return jsonify("Mensalidade removida"), 200