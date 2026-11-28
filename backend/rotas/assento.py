from flask import Blueprint, jsonify, request
from servicos.assento import AssentoDatabase

assento_blueprint = Blueprint("assento", __name__)

@assento_blueprint.route("/assento", methods=["GET"])
def get_assentos():
    id_sala = request.args.get("id_sala", "")
    numero = request.args.get("numero", "")
    return jsonify(AssentoDatabase().get_assentos(id_sala, numero)), 200


@assento_blueprint.route("/assento", methods=["POST"])
def post_assentos():
    json = request.get_json()
    id_sala = json.get("id_sala")
    numero = json.get("numero")

    AssentoDatabase().post_assentos(id_sala, numero)

    return jsonify("Assento adicionado"), 201


@assento_blueprint.route("/assento", methods=["DELETE"])
def delete_assentos():
    id_sala = request.args.get("id_sala")
    numero = request.args.get("numero")
    deletou = AssentoDatabase().delete_assentos(id_sala, numero)
    if not deletou:
        return jsonify("erro: Assento não encontrado"), 404
    return jsonify("Assento removido"), 200
