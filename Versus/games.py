"""
Configuración centralizada de juegos y resolución de assets de personajes
para el Studio Canvas 2D de VersusHighlights.
"""
import os
import re
from utils import characters_path

ALLOWED_CHAR_FOLDERS = {'tekkenchar', 'sf6char', '2xkochar', 'strivechar'}

CHAR_ALIASES = {
    'bedman': 'bedmam',
    'potemkin': 'potenkim',
    'fahkumram': 'fakhumram',
    'jacko': 'jack',
    'asukarkreutz': 'asuka',
    'elpheltvalentine': 'elphelt',
    'goldlewisdickinson': 'goldlewis',
    'elphelt': 'elphelt',
    'eddy': 'eddy',
}

GAMES = {
    'tekken8': {
        'key': 'tekken8',
        'title': 'TEKKEN 8',
        'theme_class': 'tekken8-theme',
        'accent': '#dc2626',
        'char_folder': 'tekkenchar',
        'logo': '/static/logos/tekken8logo.png',
        'default_design': 'valquiria-aurora',
        'team_size': 1,
        'roster': [
            "Kazuya", "Jin", "King", "Jun", "Paul", "Law", "Jack-8", "Lars",
            "Xiaoyu", "Nina", "Leroy", "Asuka", "Lili", "Bryan", "Hwoarang",
            "Claudio", "Azucena", "Raven", "Leo", "Steve", "Kuma", "Yoshimitsu",
            "Shaheen", "Dragunov", "Feng", "Panda", "Lee", "Alisa", "Zafina",
            "Devil Jin", "Victor", "Reina", "Eddy", "Lidia", "Heihachi",
            "Clive", "Anna", "Fahkumram", "Armor King", "Miary"
        ],
    },
    'sf6': {
        'key': 'sf6',
        'title': 'STREET FIGHTER 6',
        'theme_class': 'sf6-theme',
        'accent': '#eab308',
        'char_folder': 'sf6char',
        'logo': '/static/logos/sf6logo.png',
        'default_design': 'valquiria-aurora',
        'team_size': 1,
        'roster': [
            "Ryu", "Chun Li", "Luke", "Jamie", "Guile", "Juri", "Kimberly",
            "Ken", "E. Honda", "Blanka", "Dhalsim", "Dee Jay", "Manon",
            "Marisa", "Zangief", "Lily", "Cammy", "JP", "Rashid", "A.K.I.",
            "Ed", "Akuma", "M. Bison", "Terry Bogard", "Mai Shiranui",
            "Elena", "Sagat", "C. Viper", "Alex", "Ingrid"
        ],
    },
    '2xko': {
        'key': '2xko',
        'title': '2XKO',
        'theme_class': 'twoxko-theme',
        'accent': '#84cc16',
        'char_folder': '2xkochar',
        'logo': '/static/logos/2xkologo.png',
        'default_design': 'valquiria-aurora',
        'team_size': 2,
        'roster': [
            "Ahri", "Braum", "Darius", "Ekko", "Illaoi",
            "Jinx", "Vi", "Yasuo", "Blitzcrank", "Teemo", "Warwick"
        ],
    },
    'strive': {
        'key': 'strive',
        'title': 'GUILTY GEAR -STRIVE-',
        'theme_class': 'strive-theme',
        'accent': '#ef4444',
        'char_folder': 'strivechar',
        'logo': '/static/logos/ggstlogo.png',
        'default_design': 'valquiria-aurora',
        'team_size': 1,
        'roster': [
            "Sol Badguy", "Ky Kiske", "May", "Axl Low", "Chipp Zanuff",
            "Potemkin", "Faust", "Millia Rage", "Zato-1", "Giovanna",
            "Ramlethal Valentine", "Leo Whitefang", "Nagoriyuki", "Anji Mito",
            "I-No", "Goldlewis Dickinson", "Jack-O'", "Happy Chaos", "Baiken",
            "Testament", "Bridget", "Sin Kiske", "Bedman?", "Asuka R. Kreutz",
            "Johnny", "Elphelt Valentine", "A.B.A", "Slayer", "Queen Dizzy",
            "Venom", "Unika", "Lucy"
        ],
    },
    'custom': {
        'key': 'custom',
        'title': 'CUSTOM VERSUS',
        'theme_class': 'custom-theme',
        'accent': '#6366f1',
        'char_folder': '',
        'logo': '',
        'default_design': 'valquiria-aurora',
        'team_size': 1,
        'is_custom': True,
        'roster': [],
    },
}


def _normalize(text: str) -> str:
    return re.sub(r'[^a-z0-9]', '', (text or '').lower())


def resolve_character_map(game_key: str) -> dict:
    """Devuelve {nombre_personaje: url_estática} para un juego."""
    game = GAMES.get(game_key)
    if not game:
        return {}

    folder = game['char_folder']
    if not folder:
        return {}
    dir_path = characters_path(folder)
    if not os.path.isdir(dir_path):
        return {}

    files = [
        f for f in sorted(os.listdir(dir_path))
        if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))
    ]
    normalized_files = [(f, _normalize(os.path.splitext(f)[0])) for f in files]

    mapping = {}
    for char_name in game['roster']:
        norm_name = _normalize(char_name)
        alias_name = CHAR_ALIASES.get(norm_name, '')
        candidates = [norm_name] + ([alias_name] if alias_name else [])

        matched = None
        for cand in candidates:
            for orig_file, norm_file in normalized_files:
                if cand and (cand in norm_file or norm_file in cand):
                    matched = orig_file
                    break
            if matched:
                break

        if matched:
            mapping[char_name] = f"/characters/{folder}/{matched}"

    return mapping
