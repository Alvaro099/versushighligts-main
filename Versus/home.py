from flask import Blueprint, render_template, request
from .games import GAMES, resolve_character_map

bp = Blueprint('home', __name__)


def _clean_field(field_name: str, max_len: int = 80) -> str:
    return (request.form.get(field_name, '') or '').strip()[:max_len]


def _render_game_studio(game_key: str):
    game = GAMES[game_key]
    char_map = resolve_character_map(game_key)
    initial_data = {}
    if request.method == 'POST':
        initial_data = {
            'p1Name': _clean_field('player1_name', 60),
            'p1Twitter': _clean_field('player1_twitter', 60),
            'p1Char': _clean_field('player1_character', 60),
            'p1Char2': _clean_field('player1_character_2', 60) or _clean_field('player1_character2', 60),
            'p2Name': _clean_field('player2_name', 60),
            'p2Twitter': _clean_field('player2_twitter', 60),
            'p2Char': _clean_field('player2_character', 60),
            'p2Char2': _clean_field('player2_character_2', 60) or _clean_field('player2_character2', 60),
            'tournament': _clean_field('tournament_name', 100),
            'matchPhase': _clean_field('match_phase', 80),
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
