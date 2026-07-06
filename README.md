# Versus Highlights 🎮

**Versus Highlights** es una aplicación web potente y fácil de usar diseñada para creadores de contenido y jugadores de la comunidad de juegos de lucha (FGC). Permite generar miniaturas (thumbnails) de alta calidad de forma instantánea para tus partidas de Street Fighter 6, Tekken 8, Guilty Gear Strive y 2XKO.

---

## 🚀 Resumen del Proyecto

El objetivo principal de Versus Highlights es simplificar la creación de material visual para YouTube, Twitter y otras plataformas. Con una interfaz intuitiva, los usuarios pueden seleccionar sus personajes favoritos, ajustar sus posiciones en tiempo real y generar una imagen profesional de 1920x1080 lista para usar.

### Características Principales:
- **Soporte Multijuego**: Plantillas personalizadas para SF6, Tekken 8, GG Strive y 2XKO.
- **Edición Interactiva**: Ajusta la posición (X/Y) y el tamaño de los retratos de los personajes directamente desde la web.
- **Personalización Total**: Cambia nombres de jugadores, colores de barras y visibilidad de logotipos.
- **Preparado para Vercel**: Configuración optimizada para despliegue en la nube mediante Serverless Functions.

---

## 🛠️ Stack Tecnológico

La aplicación está construida utilizando tecnologías modernas y eficientes para garantizar velocidad y flexibilidad:

- **Backend**: [Python 3.x](https://www.python.org/) con [Flask](https://flask.palletsprojects.com/) para la lógica del servidor y rutas.
- **Procesamiento de Imágenes**: [Pillow (PIL)](https://python-pillow.org/) para la generación dinámica de las miniaturas sobre capas base.
- **Frontend**: HTML5, CSS3 (Vanilla) y JavaScript para una experiencia de usuario fluida sin dependencias pesadas.
- **Despliegue**: [Vercel](https://vercel.com/) utilizando funciones serverless para un hosting escalable y gratuito.
- **Plantillas**: Jinja2 para la renderización dinámica de componentes HTML.

---

## 📦 Instalación y Configuración Local

Si deseas ejecutar el proyecto localmente, sigue estos pasos:

1. **Clonar el repositorio**:
   ```bash
   git clone https://github.com/Alvaro099/versushighligts.git
   cd versushighligts
   ```

2. **Crear un entorno virtual**:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # En Windows: .venv\Scripts\activate
   ```

3. **Instalar dependencias**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Ejecutar la aplicación**:
   ```bash
   python run.py
   ```
   La aplicación estará disponible en `http://127.0.0.1:5000`.

---

## 📂 Estructura del Proyecto

- `/Versus`: Contiene la lógica principal de la aplicación Flask, incluyendo las rutas para cada juego.
- `/Versus/templates`: Archivos HTML para la interfaz de selección y resultados.
- `/Versus/static`: Activos estáticos (CSS, JS, imágenes base).
- `/api`: Punto de entrada para el despliegue en Vercel.
- `/characters`: Directorio donde se almacenan los retratos de los personajes (configurado para cargar assets externos o locales).

---

## 🤝 Contribuciones

¿Tienes alguna idea para mejorar Versus Highlights? ¡Las contribuciones son bienvenidas! Puedes abrir un *issue* o enviar un *pull request* con tus sugerencias o nuevos juegos que te gustaría ver integrados.

---

*Desarrollado con ❤️ para la comunidad de Fighting Games.*
