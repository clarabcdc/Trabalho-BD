from flask import Blueprint, jsonify, request
from servicos.filmes import FilmesDatabase

filmes_blueprint = Blueprint("filme", __name__)

@filmes_blueprint.route("/filmes", methods=["GET"])
def get_filmes():
    titulo = request.args.get("titulo", "")
    genero = request.args.get("genero", "")
    classificacao = request.args.get("classificacao", "")
    formato = request.args.get("formato", "")
    localizacao = request.args.get("localizacao", "")
    return jsonify(FilmesDatabase().get_filmes(titulo, genero, classificacao, formato, localizacao)), 200

@filmes_blueprint.route('/filme/em-alta', methods=['GET'])
def get_filmes_em_alta():
    return jsonify(FilmesDatabase().get_filmes_em_alta()), 200


@filmes_blueprint.route("/filmes", methods=["POST"])
def post_filmes():
    json = request.get_json()
    titulo = json.get("titulo")
    genero = json.get("genero")
    classificacao = json.get("classificacao")
    ano = json.get("ano")
    duracao = json.get("duracao")
    sinopse = json.get("sinopse")
    poster = json.get("poster")
    audio = json.get("audio")
    legenda = json.get("legenda")

    FilmesDatabase().post_filmes( titulo, genero, classificacao, ano, duracao, sinopse, poster, audio, legenda)

    return jsonify("Filme adicionado"), 201


@filmes_blueprint.route("/filmes", methods=["DELETE"])
def delete_filmes():
    id = request.args.get("id")
    deletou = FilmesDatabase().delete_filmes(id)
    if not deletou:
        return jsonify("erro: Filme não encontrado"), 404
    return jsonify("Filme removido"), 200
