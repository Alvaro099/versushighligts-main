from flask import render_template, request
from PIL import Image, ImageDraw, ImageFont, ImageColor, ImageFilter
import os
from werkzeug.utils import secure_filename
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import get_upload_dir, get_thumbnail_dir, static_path, characters_path

# Directorio raíz del proyecto (un nivel arriba de Versus/)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def crear_miniatura_2xko():
    if request.method == 'GET':
        return render_template('2xko.html')

    datos = {
        'player1': {
            'name': request.form.get('player1_name'),
            'twitter': request.form.get('player1_twitter'),
            'character': request.form.get('player1_character'),
            'character2': request.form.get('player1_character_2') or request.form.get('player1_character2'),
        },
        'player2': {
            'name': request.form.get('player2_name'),
            'twitter': request.form.get('player2_twitter'),
            'character': request.form.get('player2_character'),
            'character2': request.form.get('player2_character_2') or request.form.get('player2_character2'),
        },
        'tournament_name': request.form.get('tournament_name'),
        'match_phase': request.form.get('match_phase', ''),
        'show_logo': request.form.get('show_logo') == 'on',
        'bar1_color': request.form.get('bar1_color', '#ffffff'),
        'bar2_color': request.form.get('bar2_color', '#ffffff'),
        'p1_zoom': float(request.form.get('p1_zoom', 1.0)),
        'p2_zoom': float(request.form.get('p2_zoom', 1.0)),
        'p1_zoom_2': float(request.form.get('p1_zoom_2', 1.0)),
        'p2_zoom_2': float(request.form.get('p2_zoom_2', 1.0)),
        'p1_flip': request.form.get('p1_flip') == 'on',
        'p2_flip': request.form.get('p2_flip') == 'on',
        'p1_flip_2': request.form.get('p1_flip_2') == 'on',
        'p2_flip_2': request.form.get('p2_flip_2') == 'on',
        'p1_x_offset': int(request.form.get('p1_x_offset', 0)),
        'p1_y_offset': int(request.form.get('p1_y_offset', 0)),
        'p2_x_offset': int(request.form.get('p2_x_offset', 0)),
        'p2_y_offset': int(request.form.get('p2_y_offset', 0)),
        'p1_x_offset_2': int(request.form.get('p1_x_offset_2', 0)),
        'p1_y_offset_2': int(request.form.get('p1_y_offset_2', 0)),
        'p2_x_offset_2': int(request.form.get('p2_x_offset_2', 0)),
        'p2_y_offset_2': int(request.form.get('p2_y_offset_2', 0))
    }

    UPLOAD_FOLDER = get_upload_dir()
    # Nota: la búsqueda real de imágenes locales se ha movido dentro de crear_imagen_versus_2xko
    # tal como se solicitó para que todo el procesamiento visual ocurra allí.

    player1_portrait = request.files.get('player1_portrait')
    player2_portrait = request.files.get('player2_portrait')
    player1_portrait_2 = request.files.get('player1_portrait_2')
    player2_portrait_2 = request.files.get('player2_portrait_2')

    if player1_portrait and player1_portrait.filename:
        filename1 = secure_filename(player1_portrait.filename)
        player1_path = os.path.join(UPLOAD_FOLDER, filename1)
        player1_portrait.save(player1_path)
        datos['player1']['portrait_path'] = player1_path
    elif request.form.get('p1_portrait_path'):
        datos['player1']['portrait_path'] = request.form.get('p1_portrait_path')

    if player1_portrait_2 and player1_portrait_2.filename:
        filename1_2 = secure_filename(player1_portrait_2.filename)
        player1_path_2 = os.path.join(UPLOAD_FOLDER, filename1_2)
        player1_portrait_2.save(player1_path_2)
        datos['player1']['portrait_path_2'] = player1_path_2
    elif request.form.get('p1_portrait_path_2'):
        datos['player1']['portrait_path_2'] = request.form.get('p1_portrait_path_2')

    if player2_portrait and player2_portrait.filename:
        filename2 = secure_filename(player2_portrait.filename)
        player2_path = os.path.join(UPLOAD_FOLDER, filename2)
        player2_portrait.save(player2_path)
        datos['player2']['portrait_path'] = player2_path
    elif request.form.get('p2_portrait_path'):
        datos['player2']['portrait_path'] = request.form.get('p2_portrait_path')

    if player2_portrait_2 and player2_portrait_2.filename:
        filename2_2 = secure_filename(player2_portrait_2.filename)
        player2_path_2 = os.path.join(UPLOAD_FOLDER, filename2_2)
        player2_portrait_2.save(player2_path_2)
        datos['player2']['portrait_path_2'] = player2_path_2
    elif request.form.get('p2_portrait_path_2'):
        datos['player2']['portrait_path_2'] = request.form.get('p2_portrait_path_2')

    custom_background = request.files.get('custom_background')
    if custom_background and custom_background.filename:
        bg_filename = secure_filename(custom_background.filename)
        bg_path = os.path.join(UPLOAD_FOLDER, bg_filename)
        custom_background.save(bg_path)
        datos['custom_background'] = bg_path
    elif request.form.get('custom_background_path'):
        datos['custom_background'] = request.form.get('custom_background_path')

    # Crear la miniatura
    thumbnail_path = crear_imagen_versus_2xko(datos)

    # Extraer solo el nombre del archivo
    thumbnail_filename = os.path.basename(thumbnail_path)

    return render_template('2xko_resultado.html',
                           thumbnail_filename=thumbnail_filename,
                           datos=datos)

def crear_imagen_versus_2xko(datos):
    # Dimensiones de la imagen
    WIDTH = 1920
    HEIGHT = 1080

    # Cargar imagen de fondo (1ra capa)
    fondo_path = datos.get('custom_background') or os.path.join(BASE_DIR, 'Versus', 'static', 'VALQUIFONDO.jpg')
    img = Image.open(fondo_path)
    img = img.resize((WIDTH, HEIGHT))

    # Función de autocompletado en caso de que no suban retratos
    CHARACTERS_FOLDER = characters_path('2xkochar')
    def buscar_imagen_personaje(character_name):
        if not character_name: return None
        name_l = character_name.lower().strip()
        terms = [name_l, name_l.replace(" ", "")]
        if not os.path.exists(CHARACTERS_FOLDER): return None
        for filename in os.listdir(CHARACTERS_FOLDER):
            if filename.lower().endswith('.png'):
                file_bn = os.path.splitext(filename)[0].lower()
                for t in terms:
                    if t in file_bn or file_bn in t:
                        return os.path.join(CHARACTERS_FOLDER, filename)
        return None

    # Primero buscamos AMBOS retratos de Jugador 1
    if 'character_image' not in datos['player1']:
        img_path = buscar_imagen_personaje(datos['player1'].get('character'))
        if img_path: datos['player1']['character_image'] = img_path

    if 'character_image_2' not in datos['player1']:
        img_path2 = buscar_imagen_personaje(datos['player1'].get('character2'))
        if img_path2: datos['player1']['character_image_2'] = img_path2

    # Luego buscamos AMBOS retratos de Jugador 2
    if 'character_image' not in datos['player2']:
        img_path = buscar_imagen_personaje(datos['player2'].get('character'))
        if img_path: datos['player2']['character_image'] = img_path

    if 'character_image_2' not in datos['player2']:
        img_path2 = buscar_imagen_personaje(datos['player2'].get('character2'))
        if img_path2: datos['player2']['character_image_2'] = img_path2

    # Agregar retratos de jugadores (2da capa)
    def pegar_retrato(portrait_key, char_img_key, p_key, side):
        image_source = None
        if portrait_key in datos[p_key]:
            image_source = datos[p_key][portrait_key]
        elif char_img_key in datos[p_key]:
            image_source = datos[p_key][char_img_key]

        if image_source:
            try:
                portrait = Image.open(image_source).convert('RGBA')
                # Tamaño forzado
                portrait_width = 800
                portrait_height = 1000

                # Redimensionar manteniendo proporción y recortar (crop)
                img_ratio = portrait.width / portrait.height
                target_ratio = portrait_width / portrait_height

                # Determinar llaves correctas de offsets y zoom
                ext = "_2" if portrait_key == "portrait_path_2" else ""
                z_key = f"{p_key.replace('player', 'p')}_zoom{ext}"
                flip_key = f"{p_key.replace('player', 'p')}_flip{ext}"
                xo_key = f"{p_key.replace('player', 'p')}_x_offset{ext}"
                yo_key = f"{p_key.replace('player', 'p')}_y_offset{ext}"

                # Aplicar Zoom
                zoom = datos.get(z_key, 1.0)
                if img_ratio > target_ratio:
                    new_height = int(portrait_height * zoom)
                    new_width = int(new_height * img_ratio)
                else:
                    new_width = int(portrait_width * zoom)
                    new_height = int(new_width / img_ratio)

                portrait = portrait.resize((new_width, new_height), Image.LANCZOS)

                # Espejar si se solicita
                if datos.get(flip_key):
                    portrait = portrait.transpose(Image.FLIP_LEFT_RIGHT)

                # Recortar o Centrar
                if zoom >= 1.0:
                    left = (new_width - portrait_width) // 2
                    top = (new_height - portrait_height) // 2
                    portrait = portrait.crop((left, top, left + portrait_width, top + portrait_height))
                else:
                    canvas = Image.new('RGBA', (portrait_width, portrait_height), (0, 0, 0, 0))
                    left = (portrait_width - new_width) // 2
                    top = (portrait_height - new_height) // 2
                    canvas.paste(portrait, (left, top))
                    portrait = canvas

                # Posicionar según lado + offsets
                if side == 'left':
                    x_pos = 0 + datos.get(xo_key, 0)
                else:
                    x_pos = (WIDTH - portrait_width) + datos.get(xo_key, 0)
                
                y_pos = (HEIGHT - portrait_height) + datos.get(yo_key, 0)
                img.paste(portrait, (x_pos, y_pos), portrait if portrait.mode == 'RGBA' else None)
            except Exception as e:
                print(f"Error cargando {portrait_key} de {p_key}: {e}")

    # Primero renderizamos a los secundarios para que queden por detrás
    pegar_retrato('portrait_path_2', 'character_image_2', 'player1', 'left')
    pegar_retrato('portrait_path_2', 'character_image_2', 'player2', 'right')
    
    # Luego renderizamos a los principales para que queden por encima
    pegar_retrato('portrait_path', 'character_image', 'player1', 'left')
    pegar_retrato('portrait_path', 'character_image', 'player2', 'right')

    # Agregar imagen de barras encima (3ra capa)
    try:
        barras_path = os.path.join(BASE_DIR, 'Versus', 'static', 'Barras.png')
        barras = Image.open(barras_path).convert('RGBA')
        barras = barras.resize((WIDTH, HEIGHT))

        # Colorizar barras (Dividido en Izquierda y Derecha)
        bar1_color = datos.get('bar1_color', '#ffffff')
        bar2_color = datos.get('bar2_color', '#ffffff')

        try:
            # Crear contorno para las barras
            # Dilatamos la máscara de las barras para crear un borde negro
            barras_outline = barras.filter(ImageFilter.MaxFilter(7))
            img.paste(Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 255)), (0, 0), barras_outline)

            # Barra Izquierda
            r1, g1, b1 = ImageColor.getrgb(bar1_color)
            left_mask = barras.crop((0, 0, WIDTH // 2, HEIGHT))
            left_solid = Image.new('RGBA', left_mask.size, (r1, g1, b1, 255))
            img.paste(left_solid, (0, 0), left_mask)

            # Barra Derecha
            r2, g2, b2 = ImageColor.getrgb(bar2_color)
            right_mask = barras.crop((WIDTH // 2, 0, WIDTH, HEIGHT))
            right_solid = Image.new('RGBA', right_mask.size, (r2, g2, b2, 255))
            img.paste(right_solid, (WIDTH // 2, 0), right_mask)
        except Exception as e:
            print(f"Error colorizando barras: {e}")
            img.paste(barras, (0, 0), barras)
    except Exception as e:
        print(f"Error cargando imagen de barras: {e}")

    if datos.get('show_logo', True):
        try:
            logo_path = os.path.join(BASE_DIR, 'Versus', 'static', 'logos', '2xkologo.png')
            logo = Image.open(logo_path)
            logo = logo.resize((500, 400))
            img.paste(logo, (725, 200), logo if logo.mode == 'RGBA' else None)
        except Exception as e:
            print(f"Error cargando imagen de logo: {e}")

    # Crear objeto para dibujar (el texto irá encima de todas las capas)
    draw = ImageDraw.Draw(img)

    # Intentar cargar fuentes (usar fuente por defecto si no están disponibles)
    try:
        font_large = ImageFont.truetype(os.path.join(BASE_DIR, "Versus", "static", "fonts", "Uni Sans Heavy.otf"), 90)
        font_medium = ImageFont.truetype(os.path.join(BASE_DIR, "Versus", "static", "fonts", "Uni Sans Heavy.otf"), 50)
        font_italic = ImageFont.truetype(os.path.join(BASE_DIR, "Versus", "static", "fonts", "Uni Sans Heavy Italic.otf"), 105)
    except:
        font_large = ImageFont.load_default()
        font_medium = ImageFont.load_default()
        font_italic = ImageFont.load_default()

    # Función auxiliar para dibujar texto con contorno
    def draw_text_with_outline(draw, position, text, font, fill_color=(255, 255, 255), outline_color=(0, 0, 0),
                               outline_width=2):
        x, y = position
        # Dibujar el contorno
        for adj_x in range(-outline_width, outline_width + 1):
            for adj_y in range(-outline_width, outline_width + 1):
                if adj_x != 0 or adj_y != 0:
                    draw.text((x + adj_x, y + adj_y), text, font=font, fill=outline_color)
        # Dibujar el texto principal
        draw.text((x, y), text, font=font, fill=fill_color)

    # Agregar texto del torneo en la parte superior
    tournament_text = datos['tournament_name'] or " "
    bbox = draw.textbbox((0, 0), tournament_text, font=font_large)
    text_width = bbox[2] - bbox[0]
    draw_text_with_outline(draw, ((WIDTH - text_width) // 2, 50), tournament_text, font_large)

    # Agregar VS
    vs_text = "VS"
    bbox = draw.textbbox((0, 0), vs_text, font=font_large)
    text_width = bbox[2] - bbox[0]
    draw_text_with_outline(draw, ((WIDTH - text_width) // 2, 870), vs_text, font_large)

    # Agregar Fase del Torneo (e.g., GRAND FINALS)
    match_phase = datos.get('match_phase', '').upper()
    if match_phase:
        words = match_phase.split()
        if len(words) >= 2:
            # Primera parte (palabra 1)
            text1 = words[0]
            bbox1 = draw.textbbox((0, 0), text1, font=font_italic)
            text_width1 = bbox1[2] - bbox1[0]
            draw_text_with_outline(draw, ((WIDTH - text_width1) // 2, 500), text1, font_italic)

            # Segunda parte (resto de palabras)
            text2 = " ".join(words[1:])
            bbox2 = draw.textbbox((0, 0), text2, font=font_italic)
            text_width2 = bbox2[2] - bbox2[0]
            text_height1 = bbox1[3] - bbox1[1]
            draw_text_with_outline(draw, ((WIDTH - text_width2) // 2, 500 + text_height1 + 10), text2, font_italic)
        else:
            # Una sola palabra
            bbox = draw.textbbox((0, 0), match_phase, font=font_italic)
            text_width = bbox[2] - bbox[0]
            draw_text_with_outline(draw, ((WIDTH - text_width) // 2, 530), match_phase, font_italic)

    # Información Jugador 1 (izquierda) - Centrado en el recuadro morado izquierdo
    y_pos = 880
    player1_name = datos['player1']['name'] or "Jugador 1"
    bbox1 = draw.textbbox((0, 0), player1_name, font=font_medium)
    text_width1 = bbox1[2] - bbox1[0]

    # Ancho del recuadro morado: aproximadamente 450px (basado en la proporción de la imagen)
    box_width = 450
    # El recuadro comienza en x=0
    x_pos1 = (box_width - text_width1) // 2
    draw_text_with_outline(draw, (x_pos1, y_pos), player1_name, font_medium)

    # Información Jugador 2 (derecha) - Centrado en el recuadro morado derecho
    player2_name = datos['player2']['name'] or "Jugador 2"
    bbox2 = draw.textbbox((0, 0), player2_name, font=font_medium)
    text_width2 = bbox2[2] - bbox2[0]

    # El recuadro morado derecho comienza aproximadamente en x=1400
    box_start = 1400
    x_pos2 = box_start + (box_width - text_width2) // 2
    draw_text_with_outline(draw, (x_pos2, y_pos), player2_name, font_medium)

    # Guardar imagen
    output_folder = get_thumbnail_dir()
    os.makedirs(output_folder, exist_ok=True)
    output_filename = f"versusminiatura.png"
    output_path = os.path.join(output_folder, output_filename)
    img.save(output_path)

    return output_path