from flask import Flask, jsonify
from flask_cors import CORS
from rotas.filmes import filmes_blueprint
from rotas.cinema import cinema_blueprint
from rotas.sala import sala_blueprint
from rotas.assento import assento_blueprint
from rotas.clube import clube_blueprint
from rotas.login import auth_blueprint
from rotas.pessoa import pessoa_blueprint
from rotas.cliente import cliente_blueprint
from rotas.funcionario import funcionario_blueprint


app = Flask(__name__)
CORS(app, origins="*")


@app.route("/", methods=["GET"])
def get_autor():
    return jsonify("It is alive"), 200

app.register_blueprint(filmes_blueprint)
app.register_blueprint(cinema_blueprint)
app.register_blueprint(sala_blueprint)
app.register_blueprint(assento_blueprint)
app.register_blueprint(clube_blueprint)
app.register_blueprint(auth_blueprint)
app.register_blueprint(pessoa_blueprint)
app.register_blueprint(cliente_blueprint)
app.register_blueprint(funcionario_blueprint)
app.run("0.0.0.0", port=8000, debug=False)