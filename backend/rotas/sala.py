from flask import Blueprint, jsonify, request
from servicos.sala import SalaDatabase

sala_blueprint = Blueprint("sala", __name__)

@sala_blueprint.route("/sala", methods=["GET"])
def get_salas():
    formato_exibicao = request.args.get("formato_exibicao", "")
    id_cinema = request.args.get("id_cinema", "")
    return jsonify(SalaDatabase().get_salas(formato_exibicao, id_cinema)), 200


@sala_blueprint.route("/sala", methods=["POST"])
def post_salas():
    json = request.get_json()
    num_assentos = json.get("num_assentos")
    formato_exibicao = json.get("formato_exibicao")
    id_cinema = json.get("id_cinema")

    SalaDatabase().post_salas(num_assentos, formato_exibicao, id_cinema)

    return jsonify("Sala adicionada"), 201


@sala_blueprint.route("/sala", methods=["DELETE"])
def delete_salas():
    id = request.args.get("id_sala")
    deletou = SalaDatabase().delete_salas(id)
    if not deletou:
        return jsonify("erro: Sala não encontrada"), 404
    return jsonify("Sala removida"), 200
