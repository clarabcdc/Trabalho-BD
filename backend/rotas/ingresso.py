from flask import Blueprint, jsonify, request
from servicos.ingresso import IngressoDatabase

ingresso_blueprint = Blueprint("ingresso", __name__)

@ingresso_blueprint.route("/ingresso", methods=["GET"])
def get_ingresso():
    id_ingresso = request.args.get("id_ingresso", "")
    preco = request.args.get("preco", "")
    categoria = request.args.get("categoria", "")
    id_compra = request.args.get("id_compra", "")
    dia = request.args.get("dia", "")
    horario = request.args.get("horario", "")
    id_sala = request.args.get("id_sala", "")
    numero_assento = request.args.get("numero_assento", "")
    return jsonify(IngressoDatabase().get_ingresso(id_ingresso, preco, categoria, id_compra, dia, horario, id_sala, numero_assento)), 200


@ingresso_blueprint.route("/ingresso", methods=["POST"])
def post_ingresso():
    json = request.get_json()
    preco = json.get("preco")
    categoria = json.get("categoria")
    id_compra = json.get("id_compra")
    dia = json.get("dia")
    horario = json.get("horario")
    id_sala = json.get("id_sala")
    numero_assento = json.get("numero_assento")

    IngressoDatabase().post_ingresso(preco, categoria, id_compra, dia, horario, id_sala, numero_assento)

    return jsonify("Ingresso adicionado"), 201


@ingresso_blueprint.route("/ingresso", methods=["DELETE"])
def delete_ingresso():
    id_ingresso = request.args.get("id_ingresso")
    deletou = IngressoDatabase().delete_ingresso(id_ingresso)
    if not deletou:
        return jsonify("erro: ingresso não encontrado"), 404
    return jsonify("Ingresso removido"), 200
