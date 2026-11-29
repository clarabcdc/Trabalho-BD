import os
import re
import unicodedata
from flask import Blueprint, jsonify, request
from servicos.filmes import FilmesDatabase

filmes_blueprint = Blueprint("filme", __name__)

# Caminho absoluto até frontend/assets/img/posters (ajuste ".." se rotas/ estiver na raiz)
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
POSTERS_DIR = os.path.join(BASE_DIR, "frontend", "assets", "img", "posters")


def slugificar_titulo(titulo):
    texto = unicodedata.normalize("NFKD", str(titulo or "poster")).encode("ascii", "ignore").decode("ascii")
    texto = re.sub(r"[^a-zA-Z0-9]+", "_", texto.lower()).strip("_")
    return texto or "poster"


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


@filmes_blueprint.route("/filmes/poster", methods=["POST"])
def upload_poster():
    if "poster" not in request.files:
        return jsonify({"erro": "Nenhum arquivo enviado"}), 400

    arquivo = request.files["poster"]
    titulo = request.form.get("titulo", "poster")

    if not arquivo or arquivo.filename == "":
        return jsonify({"erro": "Arquivo inválido"}), 400

    _, ext = os.path.splitext(arquivo.filename)
    ext = ext.lower() if ext else ".jpg"
    if ext not in [".jpg", ".jpeg", ".png", ".webp"]:
        ext = ".jpg"

    nome_arquivo = f"{slugificar_titulo(titulo)}{ext}"
    os.makedirs(POSTERS_DIR, exist_ok=True)
    arquivo.save(os.path.join(POSTERS_DIR, nome_arquivo))

    caminho_banco = f"/frontend/assets/img/posters/{nome_arquivo}"
    return jsonify({"poster": caminho_banco}), 201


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

    FilmesDatabase().post_filmes(titulo, genero, classificacao, ano, duracao, sinopse, poster, audio, legenda)

    return jsonify("Filme adicionado"), 201


@filmes_blueprint.route("/filmes", methods=["DELETE"])
def delete_filmes():
    id = request.args.get("id")
    deletou = FilmesDatabase().delete_filmes(id)
    if not deletou:
        return jsonify("erro: Filme não encontrado"), 404
    return jsonify("Filme removido"), 200