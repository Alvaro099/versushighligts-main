from flask import Blueprint, render_template
from .sf6hg import crear_miniatura_sf6
from .tekken8hg import crear_miniatura_tekken
from .twoexkohg import crear_miniatura_2xko
from .strivehg import crear_miniatura_strive

bp = Blueprint('home', __name__)

@bp.route('/')
def index():
    return render_template('home.html')

@bp.route('/TEKKEN8')
def tekken8():
    peleadores_tekken = [
        "Kazuya","Jin","King","Jun","Paul","Law","Jack-8","Lars","Xiaoyu","Nina","Leroy","Asuka","Lili","Bryan",
        "Hwoarang","Claudio","Azucena","Raven","Leo","Steve","Kuma","Yoshimitsu","Shaheen","Dragunov","Feng","Panda",
        "Lee","Alisa","Zafina","Devil Jin","Victor","Reina","Eddy","Lidia","Heihachi","Clive","Anna","Fahkumram",
        "Armor King","Miary"
    ]
    return render_template('tekken8.html', peleadores_tekken=peleadores_tekken)


@bp.route('/TEKKEN8/crear', methods=['GET', 'POST'])
def crear_tekken():
    return crear_miniatura_tekken()

@bp.route('/SF6')
def sf6():
    peleadores_sf6 = [
        "Ryu","Chun Li","Luke","Jamie","Guile","Juri",
        "Kimberly","Ken","E. Honda","Blanka","Dhalsim",
        "Dee Jay","Manon","Marisa","Zangief","Lily",
        "Cammy","JP","Rashid","A.K.I.","Ed","Akuma","M. Bison","Terry Bogard",
        "Mai Shiranui","Elena","Sagat","C. Viper","Alex","Ingrid"
    ]
    return render_template('sf6.html', peleadores_sf6=peleadores_sf6)

@bp.route('/SF6/crear', methods=['GET', 'POST'])
def crear_sf6():
    return crear_miniatura_sf6()

@bp.route('/2XKO')
def twoxko():
    peleadores_2xko = [
        "Ahri","Braum",
        "Darius","Ekko",
        "Illaoi","Jinx","Vi","Yasuo",
        "Blitzcrank"
    ]
    return render_template('2xko.html' , peleadores_2xko=peleadores_2xko)

@bp.route('/2XKO/crear', methods=['GET', 'POST'])
def crear_2xko():
    return crear_miniatura_2xko()

@bp.route('/Strive')
def strive():
    peleadores_strive = [
    "Sol Badguy", "Ky Kiske", "May", "Axl Low", "Chipp Zanuff", "Potemkin", "Faust", "Millia Rage", "Zato-1",
    "Giovanna", "Ramlethal Valentine", "Leo Whitefang", "Nagoriyuki", "Anji Mito", "I-No",
    "Goldlewis Dickinson", "Jack-O'", "Happy Chaos", "Baiken", "Testament",
    "Bridget", "Sin Kiske", "Bedman?", "Asuka R. Kreutz",
    "Johnny", "Elphelt Valentine", "A.B.A", "Slayer",
    "Queen Dizzy", "Venom", "Unika", "Lucy"
]
    return render_template('strive.html', peleadores_strive=peleadores_strive)

@bp.route('/Strive/crear', methods=['GET', 'POST'])
def crear_strive():
    return crear_miniatura_strive()

