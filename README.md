# Fierros Cali

Tienda de armas traumáticas para Cali y el Valle del Cauca, construida en Next.js.

El flujo del sitio está diseñado alrededor del **Decreto 1417 de 2021**, que reclasificó
las armas traumáticas como armas de fuego en Colombia y sometió su adquisición a permiso
del Departamento Control Comercio de Armas (DCCA). En consecuencia:

- Puerta de edad 18+ al entrar.
- Los precios y las existencias no se muestran a quien no tenga un permiso verificado.
- No hay pago total en línea: se aparta un serial con un abono.
- No hay envío a domicilio. La entrega es presencial, solo al titular, con acta.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de producción
npx eslint .       # lint
npx tsc --noEmit   # tipos
```

## Estructura

| Ruta | Qué es |
| --- | --- |
| `/` | Home |
| `/catalogo` | Catálogo con filtros por tipo, calibre, marca y disponibilidad |
| `/producto/[slug]` | Ficha técnica y reserva de serial |
| `/verificacion` | Formulario de verificación del permiso |
| `/verificacion/enviada` | Confirmación de envío a revisión |
| `/reserva` | Confirmación de reserva y abono |
| `/tramite` | Requisitos y acompañamiento del permiso |
| `/contacto`, `/entrega` | Contacto y puntos de entrega |
| `/legal/[slug]` | Documentos legales (texto pendiente de abogado) |

## Panel de administración

En `/admin` se gestiona el catálogo: agregar y eliminar modelos, llenar la ficha
técnica y subir las fotos. Lo que se guarda ahí aparece en la tienda de inmediato.

### Las dos variables de entorno

| Variable | Para qué | Cómo se obtiene |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Contraseña del panel | La elegís vos. Sin ella el panel queda **cerrado**, no abierto. |
| `BLOB_READ_WRITE_TOKEN` | Guardar catálogo y fotos | Vercel la inyecta sola al crear un store de Blob y enlazarlo al proyecto. |

En Vercel: Storage → Create Database → Blob → conectarlo a este proyecto. El token
queda puesto sin que haya que copiarlo a mano. `ADMIN_PASSWORD` se agrega en
Settings → Environment Variables.

### Cómo se comporta si falta alguna

- **Sin `ADMIN_PASSWORD`**: todo `/admin` responde "Panel deshabilitado" y la ruta de
  subida devuelve 503. La tienda sigue funcionando normal. Es intencional: la ausencia
  de contraseña cierra el panel, nunca lo deja sin llave.
- **Sin `BLOB_READ_WRITE_TOKEN`**: el panel avisa arriba, las fotos no se pueden subir
  y los cambios se guardan en disco local, que en Vercel no sobrevive al siguiente
  despliegue. Sirve para desarrollo, no para producción.

### Dónde viven los datos

El catálogo es un único JSON en Blob (`catalogo/productos.json`) y cada foto es otro
blob. Mientras no se haya guardado nada, la tienda muestra el catálogo semilla de
`lib/products.ts`. Al eliminar un modelo o quitarle una foto, el archivo correspondiente
se borra del almacenamiento.

Las fotos se suben desde el navegador directamente al almacenamiento, con un permiso
temporal que emite `/api/admin/subir` solo si hay sesión abierta. No pasan por la
función serverless, que tiene un tope de tamaño muy por debajo del de una foto normal.

### Seguridad

La sesión es una cookie `httpOnly` firmada con HMAC, derivada de `ADMIN_PASSWORD`:
cambiar la contraseña invalida las sesiones abiertas. Cada Server Action verifica la
sesión por su cuenta, porque una acción es alcanzable por POST directo aunque la
interfaz no la muestre.

## Datos pendientes

Todo lo que aparece **entre corchetes** en la interfaz es un dato del negocio que falta.
No se inventa ninguno. Para cargarlos:

- `lib/site.ts` — NIT, dirección, teléfono, WhatsApp y las cifras de la franja de confianza.
- `lib/products.ts` — `precio` y `abono` de cada modelo (hoy `null`), más el inventario real.
- `app/legal/[slug]/page.tsx` — los textos legales los redacta y firma un abogado.

## Qué falta para operar de verdad

Esto es el sitio público más la interfaz de los flujos regulados. Todavía **no** existe:

1. **Backend de verificación.** El formulario de `/verificacion` valida en el navegador y
   marca el permiso como "en revisión", pero no persiste nada ni sube documentos. Antes de
   recibir cédulas y permisos reales hace falta almacenamiento cifrado, un panel interno de
   revisión, política de retención y el aviso de habeas data (Ley 1581 de 2012).
2. **Pasarela de pago.** El botón de abono no cobra. Wompi y PayU suelen prohibir el rubro
   de armas en sus términos: confirmá la aceptación antes de construir esta parte.
3. **Inventario por serial.** Hoy los seriales están en `lib/products.ts`. La trazabilidad
   exige tratar cada unidad como un registro individual en base de datos, no como stock.

### Interruptor de demostración

Mientras no exista el backend, el pie de página incluye un enlace marcado
**"Vista de demostración"** que simula un permiso aprobado, para poder revisar el catálogo
con precios y la pantalla de reserva. Se elimina junto con el componente `SwitchDemo`
en `components/Footer.tsx` cuando entre la verificación real.

## Despliegue en Vercel

El proyecto es un Next.js estándar, sin configuración especial.

**Opción A, desde el panel de Vercel:** importar este repositorio en
<https://vercel.com/new>. Vercel detecta Next.js y no hace falta tocar nada.

**Opción B, desde la línea de comandos:**

```bash
npm i -g vercel
vercel login
vercel --prod
```

No hay variables de entorno todavía. `robots` está en `noindex` en `app/layout.tsx`:
quitalo cuando el sitio esté listo para indexarse.
