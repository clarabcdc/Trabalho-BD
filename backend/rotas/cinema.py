from flask import Blueprint, jsonify, request
from servicos.cinema import CinemaDatabase

cinema_blueprint = Blueprint("cinema", __name__)

@cinema_blueprint.route("/cinema", methods=["GET"])
def get_cinemas():
    localizacao = request.args.get("localizacao", "")
    return jsonify(CinemaDatabase().get_cinemas(localizacao)), 200

@cinema_blueprint.route("/cinema", methods=["GET"])
def get_nome_cinemas():
    return jsonify(CinemaDatabase().get_cinemas()), 200


@cinema_blueprint.route("/cinema", methods=["POST"])
def post_cinemas():
    json = request.get_json()
    localizacao = json.get("localizacao")

    CinemaDatabase().post_cinemas(localizacao)

    return jsonify("Cinema adicionado"), 201


@cinema_blueprint.route("/cinema", methods=["DELETE"])
def delete_cinemas():
    id = request.args.get("id_cinema")
    deletou = CinemaDatabase().delete_cinemas(id)
    if not deletou:
        return jsonify("erro: Cinema não encontrado"), 404
    return jsonify("Cinema removido"), 200
