# 🎫 EntradasRD — Sistema de Venta de Entradas

Proyecto final individual — **Lia Ramírez Fernández**
Tema asignado: *Sistema de venta de entradas*

Aplicación web de una sola página que permite explorar eventos (urbano,
conciertos, festivales, teatro, deportes y cine), seleccionar la cantidad de
entradas, aplicar descuentos, elegir un método de pago y completar una
compra guiada por pasos, con boleto digital de confirmación.

> Todos los artistas, festivales y recintos del catálogo son **ficticios**,
> creados especialmente para este proyecto académico.

---

## 📁 Estructura del proyecto

```
venta-entradas/
├── index.html          → estructura semántica de la página
├── css/
│   └── style.css        → estilos, diseño responsivo y tema visual
├── assets/
│   └── images/           → imágenes originales del hero y los eventos
├── js/
│   ├── data.js           → catálogo de eventos, descuentos y métodos de pago
│   └── app.js              → lógica de la aplicación (JavaScript)
├── DOCUMENTACION.md      → objetivo, usuarios y funcionalidades del proyecto
├── evidencias/            → capturas de ejecución en el servidor local
└── README.md              → este archivo
```

## ▶️ Cómo ejecutar el proyecto en un servidor local

El proyecto usa `localStorage`, por lo que **debe abrirse a través de un
servidor web local** y no directamente como archivo (`file://`).

### Opción 1 — Python (recomendada)

1. Abrir una terminal dentro de la carpeta `venta-entradas`.
2. Ejecutar:
   ```
   python3 -m http.server 8000
   ```
3. Abrir el navegador en `http://localhost:8000`.

### Opción 2 — Extensión "Live Server" de VS Code

1. Abrir la carpeta `venta-entradas` en Visual Studio Code.
2. Instalar la extensión **Live Server**.
3. Clic derecho sobre `index.html` → **"Open with Live Server"**.

### Opción 3 — Node.js

```
npx http-server .
```

---

## 🧭 Cómo usar la aplicación

1. **Explorar**: usar el buscador, los filtros por categoría (pastillas) o
   el orden por fecha/precio. El botón ★ Favoritos filtra solo los
   eventos marcados como favoritos.
2. **Comprar**: presionar "Comprar" en el evento deseado. Se abre un flujo
   guiado de 4 pasos:
   1. **Datos** — tipo de cliente, nombre, correo, teléfono y términos.
   2. **Entradas** — cantidad (con botones +/−) y código promocional.
   3. **Pago** — método de pago simulado y resumen de totales con ITBIS.
   4. **Confirmación** — revisión final antes de confirmar la compra.
3. **Códigos promocionales de prueba**: `ESTUDIANTE10`, `TAQUILLA15`,
   `BIENVENIDA5`.
4. **Descuentos**: tipo de cliente (Estudiante 10%, VIP 20%), código
   promocional o descuento automático por volumen (5+ entradas, 15%). Los
   tres **no se acumulan**: se aplica siempre el mayor.
5. **ITBIS**: 18% calculado automáticamente sobre el monto ya descontado.
6. **Confirmación**: al finalizar se genera un código de orden único, un
   resumen de compra y la opción de **descargar un comprobante** en texto.
7. **Mis Entradas**: botón en la barra superior; muestra el historial de
   compras guardado en el navegador.

## ⚙️ Requisitos técnicos cubiertos

- HTML semántico (`header`, `main`, `section`, `fieldset`, `footer`, etc.)
- CSS externo, responsivo (mobile-first) y con identidad visual propia.
- JavaScript para validaciones por paso, cálculo dinámico de totales,
  búsqueda, filtrado, orden, favoritos y generación/descarga de comprobante.
- Formulario validado (nombre, correo, teléfono, términos, cantidad, pago).
- Búsqueda + filtro por categoría + orden + favoritos.
- `localStorage` para persistir el catálogo, favoritos e historial de
  compras entre sesiones.
- Diseño adaptable a computadoras y dispositivos móviles.
- Imágenes originales optimizadas para la interfaz, con carga diferida en las
  tarjetas de eventos.

## 🌐 Compatibilidad

Probado en las últimas versiones de Chrome, Edge y Firefox. Requiere
conexión a internet solo para cargar las tipografías de Google Fonts (si no
hay conexión, el sitio usa una tipografía de reemplazo automáticamente).
