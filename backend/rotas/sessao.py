from flask import Blueprint, jsonify, request, json, Response
from servicos.sessao import SessaoDatabase

sessao_blueprint = Blueprint("sessao", __name__)

@sessao_blueprint.route("/sessao", methods=["GET"])
def get_sessoes():
    dia = request.args.get("dia", "")
    id_sala = request.args.get("id_sala", "")
    id_filme = request.args.get("id_filme", "")
    tuplas = SessaoDatabase().get_sessoes(dia, id_sala, id_filme)
    return Response(json.dumps(tuplas, default=str), mimetype="application/json"), 200


@sessao_blueprint.route("/sessao", methods=["POST"])
def post_sessoes():
    json = request.get_json()
    dia = json.get("dia")
    horario = json.get("horario")
    id_sala = json.get("id_sala")
    id_filme = json.get("id_filme")

    SessaoDatabase().post_sessoes(dia, horario, id_sala, id_filme)

    return jsonify("Sessao adicionada"), 201


@sessao_blueprint.route("/sessao", methods=["DELETE"])
def delete_sessoes():
    dia = request.args.get("dia")
    horario = request.args.get("horario")
    id_sala = request.args.get("id_sala")
    deletou = SessaoDatabase().delete_sessoes(dia, horario, id_sala)
    if not deletou:
        return jsonify("erro: Sessao não encontrada"), 404
    return jsonify("Sessao removida"), 200
