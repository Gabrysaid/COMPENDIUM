# Compendium

App personal en español para llevar hábitos, diario, enfoque, ejercicio, comida y dinero.

**Instalar:** https://gabrysaid.github.io/COMPENDIUM/

## Qué hace

- **Racha completa:** se enciende solo si todas las secciones están al día.
- **Calendario:** mes, semana y día, con eventos que se repiten.
- **Hábitos:** rachas con los días que tú elijas.
- **Diario:** lo que hiciste en el día, con fecha, hora, actividades, ánimo y sentimientos.
- **Análisis:** compara tu ánimo con tus hábitos, ejercicio y comida, sin IA y dentro del dispositivo.
- **Enfoque:** temporizador pomodoro con descansos e historial.
- **Calculadora:** científica, con historial.
- **Convertidor:** 29 tipos de medidas y cálculos de fechas, edad, descuento, IVA, hora mundial, préstamo e inversión.
- **Nivel:** inclinación, ángulo de un borde y giro con los sensores del teléfono.
- **Letrero LED:** texto grande que se mueve, para verse desde lejos.
- **Biblioteca:** los PDF que elijas, con animación de hoja y sin internet. A la nube va tu avance; los PDF, solo si lo activas. También recibe PDF desde Compartir (Android) y Abrir con (computadora). El lector usa [PDF.js](https://mozilla.github.io/pdf.js/) de Mozilla (licencia Apache 2.0, en `pdf/`).
- **Descubre:** un feed para deslizar con ciencia, tecnología y curiosidades de los temas que elijas, con fotos, videos cortos y retos, sin IA. Usa Wikipedia en español (textos CC BY-SA) y el archivo de imágenes de la NASA. Los comentarios son publicaciones públicas de Bluesky. Necesita internet.
- **Juegos:** ajedrez, billar 8, engranes (junta 3 en línea o 4 en cuadro), sudoku, buscaminas, bloques y una ruleta personalizable, sin internet.
- **Fotos en el diario; dibujos, fotos, audios y videos en las notas.**
- **Brújula:** dirección en grados y rumbo fijo.
- **Notas:** en recuadros que puedes mover, con color o foto de fondo. Se guardan solas, con buscador.
- **Compras:** lista por pasillo, con precios, total, dictado y gasto anotado al terminar.
- **Ejercicio:** rutinas, series, peso y cronómetro de descanso, y otras actividades como correr o calistenia.
- **Comida:** cada alimento se guarda por separado con su medida (pieza, taza, cucharada, gramos), la hora y las calorías. Cuenta tu proteína y te dice cuánta falta. En Hoy ves cuánto te queda o te sobra según tu ejercicio del día. Incluye gráfica por día, semana, mes, año y todo. La IA es opcional y solo entra con alimentos nuevos.
- **Mi perfil:** meta diaria de calorías según tu cuerpo, tu ejercicio y tu objetivo, sin IA.
- **Dinero:** cuánto te queda en la semana y cuánto puedes gastar por día, y el total por cuentas y deudas.

## Cómo está hecha

HTML, CSS y JavaScript, sin dependencias ni servidor. Es una app web instalable (PWA): funciona sin internet y guarda los datos en el dispositivo.

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Página de descarga |
| `app.html` | La app |
| `local.js` | Guardado de datos y copias de seguridad |
| `nube.js` | Guardado automático en un repositorio privado (opcional) |
| `ia.js` | Calorías por foto con tu propia llave de Gemini (opcional) |
| `google.js` | Conexión con Google Calendar (opcional) |
| `sw.js` | Uso sin internet |

Creada por Gabrysaid con ayuda de Claude.
