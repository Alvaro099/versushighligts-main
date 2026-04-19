"""
utils.py - Paths centralizados para el proyecto VersusHighlights
Soporta ejecución local y en Vercel (filesystem read-only, /tmp disponible)
"""
import os

# Directorio raíz del proyecto
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# En Vercel el filesystem es read-only; usamos /tmp para archivos generados
IS_VERCEL = os.environ.get('VERCEL', False)

def get_output_dir(subfolder: str) -> str:
    """Devuelve el directorio de salida correcto según el entorno."""
    if IS_VERCEL:
        path = os.path.join('/tmp', subfolder)
    else:
        path = os.path.join(BASE_DIR, 'Versus', 'static', subfolder)
    os.makedirs(path, exist_ok=True)
    return path

def get_upload_dir() -> str:
    return get_output_dir('uploads')

def get_thumbnail_dir() -> str:
    return get_output_dir('thumbnails')

def static_path(*parts) -> str:
    """Construye un path absoluto dentro de Versus/static/"""
    return os.path.join(BASE_DIR, 'Versus', 'static', *parts)

def characters_path(game_folder: str) -> str:
    """Construye el path a la carpeta de personajes de un juego."""
    return os.path.join(BASE_DIR, 'characters', game_folder)
