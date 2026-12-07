from flask import Blueprint, render_template, request
from .games import GAMES, resolve_character_map

bp = Blueprint('home', __name__)


def _render_game_studio(game_key: str):
    game = GAMES[game_key]
    char_map = resolve_character_map(game_key)
    initial_data = {}
    if request.method == 'POST':
        initial_data = {
            'p1Name': request.form.get('player1_name', ''),
            'p1Twitter': request.form.get('player1_twitter', ''),
            'p1Char': request.form.get('player1_character', ''),
            'p1Char2': request.form.get('player1_character_2') or request.form.get('player1_character2', ''),
            'p2Name': request.form.get('player2_name', ''),
            'p2Twitter': request.form.get('player2_twitter', ''),
            'p2Char': request.form.get('player2_character', ''),
            'p2Char2': request.form.get('player2_character_2') or request.form.get('player2_character2', ''),
            'tournament': request.form.get('tournament_name', ''),
            'matchPhase': request.form.get('match_phase', ''),
        }
    return render_template(
        'studio.html',
        game=game,
        char_map=char_map,
        initial_data=initial_data,
    )


@bp.route('/')
def index():
    return render_template('home.html')


@bp.route('/TEKKEN8')
@bp.route('/TEKKEN8/crear', methods=['GET', 'POST'])
def tekken8():
    return _render_game_studio('tekken8')


@bp.route('/SF6')
@bp.route('/SF6/crear', methods=['GET', 'POST'])
def sf6():
    return _render_game_studio('sf6')


@bp.route('/2XKO')
@bp.route('/2XKO/crear', methods=['GET', 'POST'])
def twoxko():
    return _render_game_studio('2xko')


@bp.route('/Strive')
@bp.route('/Strive/crear', methods=['GET', 'POST'])
def strive():
    return _render_game_studio('strive')


@bp.route('/CUSTOM')
@bp.route('/CUSTOM/crear', methods=['GET', 'POST'])
def custom():
    return _render_game_studio('custom')
