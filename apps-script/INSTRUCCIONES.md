# Conectar el formulario con una planilla de Google

Se hace una sola vez y lleva unos 10 minutos. Las respuestas van a aparecer como filas nuevas en una planilla de tu cuenta.

1. Entrá a [sheets.new](https://sheets.new) con tu cuenta de Google y ponele un nombre a la planilla, por ejemplo **Confirmaciones Belén & Agustín**.
2. En el menú, abrí **Extensiones → Apps Script**.
3. Borrá el código de ejemplo y pegá todo el contenido de [`Codigo.gs`](Codigo.gs). Guardá con el ícono del disquete.
4. Arriba a la derecha, tocá **Implementar → Nueva implementación**.
   - En el engranaje, elegí el tipo **Aplicación web**.
   - **Ejecutar como:** Yo.
   - **Quién tiene acceso:** Cualquier usuario.
   - Tocá **Implementar**.
5. Google te va a pedir permiso para que el script edite tus planillas. Aceptá con tu cuenta. Si aparece el aviso “Google no verificó esta app”, tocá **Configuración avanzada → Ir a … (no seguro)**. Aparece porque el script es tuyo y no pasó por una revisión de Google.
6. Copiá la **URL de la aplicación web**. Termina en `/exec`.
7. Abrí `js/datos.js` y pegala en `rsvp.urlScript`:

   ```js
   rsvp: {
     urlScript: 'https://script.google.com/macros/s/XXXXXXXX/exec',
     ...
   ```

8. Publicá de nuevo la web y enviá una confirmación de prueba. En la planilla aparece la hoja **Confirmaciones** con la fila nueva. Después podés borrar esa fila.

## Si cambiás el código del script

Usá **Implementar → Administrar implementaciones → editar (lápiz) → Versión: Nueva versión**. Así la URL sigue siendo la misma.

## Qué se guarda

| Columna | Contenido |
| --- | --- |
| Fecha de envío | Fecha y hora en que se envió la confirmación |
| Nombre y apellido | Quien confirma |
| ¿Asiste? | Sí / No |
| Acompañantes | Cantidad, de 0 a 4 |
| Nombres de acompañantes | Separados por punto y coma |
| Total de personas | 1 + acompañantes si asiste, 0 si no |
| Restricciones alimentarias, Canción, Mensaje | Lo que hayan escrito |

Si alguien envía dos veces, aparecen dos filas. Ordená por nombre para detectar los duplicados.
