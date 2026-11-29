from flask import Flask, jsonify
from flask_cors import CORS
from rotas.filmes import filmes_blueprint
from rotas.cinema import cinema_blueprint
from rotas.sala import sala_blueprint
from rotas.assento import assento_blueprint
from rotas.sessao import sessao_blueprint
from rotas.clube import clube_blueprint
from rotas.login import auth_blueprint
from rotas.pessoa import pessoa_blueprint
from rotas.cliente import cliente_blueprint
from rotas.funcionario import funcionario_blueprint
from rotas.bomboniere import bomboniere_blueprint
from rotas.pagamento import pagamento_blueprint
from rotas.pedido import pedido_blueprint
from rotas.pedido_produto import pedido_produto_blueprint
from rotas.ingresso import ingresso_blueprint
from rotas.cadastro import cadastro_blueprint
from rotas.meus_pedidos import meus_pedidos_blueprint
<<<<<<< HEAD
from rotas.assina import assina_blueprint
=======
from rotas.dashboard import dashboard_blueprint
>>>>>>> fed9746 (Feat: [Dashboard] Exibe filmes em cartaz na filial e filtra por periodo)


app = Flask(__name__)
CORS(app, origins="*")

@app.route("/", methods=["GET"])
def get_autor():
    return jsonify("It is alive"), 200

app.register_blueprint(filmes_blueprint)
app.register_blueprint(cinema_blueprint)
app.register_blueprint(sala_blueprint)
app.register_blueprint(assento_blueprint)
app.register_blueprint(sessao_blueprint)
app.register_blueprint(clube_blueprint)
app.register_blueprint(auth_blueprint)
app.register_blueprint(pessoa_blueprint)
app.register_blueprint(cliente_blueprint)
app.register_blueprint(funcionario_blueprint)
app.register_blueprint(bomboniere_blueprint)
app.register_blueprint(pagamento_blueprint)
app.register_blueprint(pedido_blueprint)
app.register_blueprint(pedido_produto_blueprint)
app.register_blueprint(ingresso_blueprint)
app.register_blueprint(cadastro_blueprint)
app.register_blueprint(meus_pedidos_blueprint)
<<<<<<< HEAD
app.register_blueprint(assina_blueprint)
=======
app.register_blueprint(dashboard_blueprint)
>>>>>>> fed9746 (Feat: [Dashboard] Exibe filmes em cartaz na filial e filtra por periodo)


app.run("0.0.0.0", port=8000, debug=False)