# Invitación digital — Belén & Agustín

Web estática (HTML, CSS y JavaScript, sin dependencias) pensada para celular primero.

## Estructura

| Archivo / carpeta | Para qué sirve |
| --- | --- |
| `index.html` | Estructura de todas las vistas: portada, invitación, Detalles, Nuestra historia y Confirmar |
| **`js/datos.js`** | **Todos los textos, lugares, horarios, fotos y la configuración del formulario. Es el único archivo que hace falta editar.** |
| `js/app.js` | Lógica: apertura del sobre, navegación, formulario |
| `css/estilos.css` | Diseño (móvil, tablet y escritorio) |
| `assets/fotos/` | Acá van tus fotos |
| `assets/flores/` | Ramos ilustrados provisionales |
| `assets/svg/` | Relieve del sobre y lacres |
| `assets/img/` | Fotos de hortensias (Unsplash) |
| `apps-script/` | Script y pasos para recibir las confirmaciones en una planilla de Google |
| `herramientas/` | Servidor local y generador de recursos (no se publica) |
| `referencias/` | Capturas de referencia (no se publica) |

## Ver la invitación en tu computadora

```powershell
node herramientas/servidor.mjs
```

Abrí <http://localhost:5173>. En local aparece abajo a la derecha un aviso con los **datos pendientes**. En la web publicada no aparece.

> La invitación recuerda durante la sesión que el sobre ya se abrió. Para volver a ver la portada cerrada, abrí `http://localhost:5173/#portada` o una pestaña nueva.

## Completar los datos pendientes

Todo se edita en `js/datos.js`:

- `fraseSobre`: la frase de la tarjeta que asoma del sobre.
- `ceremonia` y `recepcion`: nombre, dirección, hora (`'17:30'`) y enlace de Google Maps. En Maps, buscá el lugar y usá **Compartir → Copiar enlace**. Mientras falte el enlace, el botón muestra "Ubicación próximamente" y no lleva a ningún lado.
- `detalles.itinerario`: podés agregar momentos (fiesta, torta, etc.). Los íconos disponibles están listados en el archivo.
- `detalles.vestimenta` y `detalles.regalos`.
- `historia`: un texto por párrafo.
- `fotos`: rutas de tus fotos en `assets/fotos/`. Usá `color: true` para la foto a color.
- `rsvp.urlScript`: URL del script de Google (ver `apps-script/INSTRUCCIONES.md`). Mientras esté vacía, el formulario funciona en **modo de prueba**: no guarda nada y lo avisa al enviar.
- `rsvp.fechaLimite`: después de esa fecha, el formulario se cierra solo.

## Reemplazar los ramos provisionales por un pack PNG

1. Comprá un pack de hortensias blancas en PNG con fondo transparente. Buscá "white hydrangea png clipart" o "watercolor hydrangea bouquet png" en Etsy o Creative Market.
2. Copiá los archivos a `assets/flores/`.
3. En `js/datos.js → flores`, cambiá cada ruta. Por ejemplo, `alto: 'assets/flores/ramo-1.png'`.
   - `alto`: ramo vertical (lavanda o calas arriba, hortensias abajo). Va en la esquina superior izquierda de la portada y junto al sobre abierto.
   - `esquina`: ramo con verde colgante. Va abajo a la derecha de la portada y sobre la tarjeta de fecha.
   - `chico`: ramo pequeño. Va entre la tarjeta de nombres y el disco de Detalles, y en el encabezado del formulario.
   - `columna`: columna floral vertical del collage de Nuestra historia.
   - `polaroid`: ramo con tallo largo que se apoya sobre las Polaroids.

Si un PNG tiene otras proporciones, puede hacer falta mover su posición en `css/estilos.css` (clases `.p-ramo-a`, `.p-ramo-b`, `.p-ramo-c`, `.flor--portada-a`, `.flor--portada-b`, `.polaroid__flor`, `.collage__flores`).

## Publicar en Vercel

1. Subí la carpeta a un repositorio de GitHub, o usá `npx vercel` desde la carpeta.
2. En Vercel, creá el proyecto con **Framework Preset: Other**, sin comando de build y con la raíz del proyecto como carpeta de salida.
3. `.vercelignore` deja fuera las referencias, las herramientas y el script de Google.

Cada vez que cambies `js/datos.js`, volvé a publicar (con GitHub conectado se publica solo al hacer push).
