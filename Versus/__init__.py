from flask import Flask, Response, send_from_directory, abort, request
from werkzeug.security import safe_join
from werkzeug.utils import secure_filename
from Versus import home
from Versus.games import ALLOWED_CHAR_FOLDERS
from utils import characters_path
import os

ALLOWED_IMAGE_EXTENSIONS = {'.png', '.jpg', '.jpeg', '.webp'}

CSP_BASE_DIRECTIVES = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' blob: data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
]

PERMISSIONS_POLICY = (
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), "
    "magnetometer=(), microphone=(), payment=(), usb=(), interest-cohort=()"
)

SECURITY_TXT = (
    "Contact: https://github.com/Alvaro099/versushighligts-main/security/advisories/new\n"
    "Expires: 2027-12-06T23:59:59Z\n"
    "Preferred-Languages: es, en\n"
    "Canonical: https://versushighligts-main.vercel.app/.well-known/security.txt\n"
)

ROBOTS_TXT = (
    "User-agent: *\n"
    "Allow: /\n"
    "Disallow: /thumbnails/\n"
)


def create_app():
    app = Flask(__name__, static_folder='static')

    # Configuración de seguridad base
    app.config['MAX_CONTENT_LENGTH'] = 2 * 1024 * 1024  # 2 MB
    app.config['SESSION_COOKIE_HTTPONLY'] = True
    app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
    app.config['SESSION_COOKIE_SECURE'] = bool(os.environ.get('VERCEL'))

    app.register_blueprint(home.bp)

    @app.after_request
    def apply_security_headers(response):
        is_https = (
            request.is_secure
            or request.headers.get('X-Forwarded-Proto', '').lower() == 'https'
            or bool(os.environ.get('VERCEL'))
        )
        directives = list(CSP_BASE_DIRECTIVES)
        if is_https:
            directives.append("upgrade-insecure-requests")
            response.headers['Strict-Transport-Security'] = (
                'max-age=63072000; includeSubDomains; preload'
            )

        response.headers['Content-Security-Policy'] = '; '.join(directives)
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '0'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response.headers['Permissions-Policy'] = PERMISSIONS_POLICY
        response.headers['Cross-Origin-Opener-Policy'] = 'same-origin'
        response.headers['Cross-Origin-Resource-Policy'] = 'same-origin'
        response.headers['Cross-Origin-Embedder-Policy'] = 'credentialless'
        return response

    @app.route('/.well-known/security.txt')
    @app.route('/security.txt')
    def security_txt():
        return Response(SECURITY_TXT, mimetype='text/plain; charset=utf-8')

    @app.route('/robots.txt')
    def robots_txt():
        return Response(ROBOTS_TXT, mimetype='text/plain; charset=utf-8')

    # Ruta para servir thumbnails generados (soporta /tmp en Vercel)
    @app.route('/thumbnails/<filename>')
    def serve_thumbnail(filename):
        safe_name = secure_filename(filename)
        ext = os.path.splitext(safe_name)[1].lower()
        if not safe_name or safe_name != filename or ext not in ALLOWED_IMAGE_EXTENSIONS:
            abort(404)

        tmp_folder = '/tmp/thumbnails'
        static_folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'thumbnails')
        tmp_candidate = safe_join(tmp_folder, safe_name)
        if tmp_candidate and os.path.isfile(tmp_candidate):
            return send_from_directory(tmp_folder, safe_name)
        return send_from_directory(static_folder, safe_name)

    # Ruta para servir imágenes de personajes desde /characters/<folder>/<filename>
    @app.route('/characters/<folder>/<path:filename>')
    def serve_character(folder, filename):
        if folder not in ALLOWED_CHAR_FOLDERS:
            abort(404)
        ext = os.path.splitext(filename)[1].lower()
        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            abort(404)
        return send_from_directory(characters_path(folder), filename)

    # Ruta para el favicon
    @app.route('/favicon.ico')
    def favicon():
        return send_from_directory(os.path.join(app.root_path, 'static'),
                                   'favicon.ico', mimetype='image/vnd.microsoft.icon')

    return app
