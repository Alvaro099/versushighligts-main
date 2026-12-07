from flask import Flask, send_from_directory, abort
from Versus import home
from Versus.games import ALLOWED_CHAR_FOLDERS
from utils import characters_path
import os

def create_app():
    app = Flask(__name__, static_folder='static')

    app.register_blueprint(home.bp)

    # Ruta para servir thumbnails generados (soporta /tmp en Vercel)
    @app.route('/thumbnails/<filename>')
    def serve_thumbnail(filename):
        # En Vercel el filesystem es read-only excepto /tmp
        tmp_folder = '/tmp/thumbnails'
        static_folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'thumbnails')
        folder = tmp_folder if os.path.exists(tmp_folder) and os.listdir(tmp_folder) else static_folder
        if os.path.exists(os.path.join(tmp_folder, filename)):
            return send_from_directory(tmp_folder, filename)
        return send_from_directory(static_folder, filename)

    # Ruta para servir imágenes de personajes desde /characters/<folder>/<filename>
    @app.route('/characters/<folder>/<path:filename>')
    def serve_character(folder, filename):
        if folder not in ALLOWED_CHAR_FOLDERS:
            abort(404)
        return send_from_directory(characters_path(folder), filename)

    # Ruta para el favicon
    @app.route('/favicon.ico')
    def favicon():
        return send_from_directory(os.path.join(app.root_path, 'static'),
                                   'favicon.ico', mimetype='image/vnd.microsoft.icon')

    return app
