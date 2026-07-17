# Documentación del Proyecto

**Proyecto:** EntradasRD — Sistema de venta de entradas
**Estudiante:** Lia Ramírez Fernández
**Tema asignado:** 🎫 Sistema de venta de entradas

## 1. Objetivo

Desarrollar una aplicación web de alta calidad visual que permita a una
persona explorar una cartelera de eventos (urbano, conciertos, festivales,
teatro, deportes y cine), seleccionar la cantidad de entradas, aplicar
descuentos por tipo de cliente, código promocional o volumen, elegir un
método de pago y completar la compra siguiendo un flujo guiado por pasos,
obteniendo al final un boleto digital con código de confirmación.

## 2. Usuarios

- **Comprador general:** cualquier persona que quiera revisar la cartelera,
  comparar precios y fechas, y comprar entradas desde su computadora o
  celular.
- **Comprador estudiante o VIP:** usuario que se identifica con un tipo de
  cliente para acceder a un descuento automático, o que aprovecha un código
  promocional.
- **Comprador frecuente:** consulta su historial de compras ("Mis
  Entradas") guardado en el navegador.
- **Organizador / evaluador del proyecto:** revisa que el flujo de compra,
  las validaciones y el cálculo de totales funcionen correctamente.

## 3. Funcionalidades principales

| Funcionalidad | Descripción |
|---|---|
| Catálogo de eventos | Tarjetas con categoría, recinto, fecha, hora, precio y disponibilidad. |
| Hero con carrusel | Banner principal con mensajes rotativos y navegación manual/automática. |
| Búsqueda | Filtra eventos por nombre o recinto en tiempo real. |
| Filtro por categoría | Urbano, concierto, festival, teatro, deportivo o cine, mediante pastillas. |
| Orden de resultados | Por fecha próxima, precio ascendente o precio descendente. |
| Favoritos | Marcar eventos con ★ y filtrar "solo favoritos"; se guarda en el navegador. |
| Checkout por pasos | Flujo guiado de 4 pasos: Datos → Entradas → Pago → Confirmación. |
| Tipo de cliente | General, Estudiante (10% dto.) o VIP (20% dto.). |
| Código promocional | Validación de códigos con distintos porcentajes de descuento. |
| Descuento por volumen | 15% automático al comprar 5 o más entradas. |
| Regla de descuentos | Tipo de cliente, código promocional y volumen no se acumulan: se aplica el mayor. |
| Método de pago | Selección simulada entre tarjeta, transferencia o pago en taquilla. |
| Cálculo dinámico del total | Subtotal, descuento, ITBIS (18%) y total se recalculan en tiempo real. |
| Formulario validado | Nombre, correo, teléfono, cantidad, método de pago y términos, con errores específicos por paso. |
| Confirmación y comprobante | Pantalla de éxito con resumen y botón para descargar un comprobante en texto. |
| Historial de compras | Guardado en `localStorage`, consultable y borrable desde "Mis Entradas". |
| Actualización de disponibilidad | Cada compra descuenta las entradas vendidas, persistido entre sesiones. |
| Diseño responsivo | La interfaz se adapta a pantallas de computadora, tablet y celular. |

## 4. Flujo de uso resumido

1. La persona explora la cartelera desde el hero o los filtros.
2. Selecciona "Comprar" en el evento de interés.
3. **Paso 1 — Datos:** elige tipo de cliente y completa sus datos de contacto.
4. **Paso 2 — Entradas:** ajusta la cantidad y, opcionalmente, aplica un código promocional.
5. **Paso 3 — Pago:** elige un método de pago y revisa el resumen de totales con ITBIS.
6. **Paso 4 — Confirmación:** revisa todo el pedido y confirma la compra.
7. Recibe un boleto digital con código de orden y puede descargar el comprobante.
8. Puede revisar todas sus compras anteriores desde "Mis Entradas".

## 5. Tecnologías utilizadas

- **HTML5** semántico
- **CSS3** (variables personalizadas, Grid, Flexbox, media queries, tipografías Sora e Inter)
- **JavaScript** (ES6, sin frameworks ni librerías externas)
- **localStorage** del navegador para persistencia de datos
- Servidor web local para la ejecución (Python `http.server` / Live Server)

## 6. Nota sobre el diseño

El catálogo utiliza artistas, festivales y recintos completamente
ficticios. Se evitó intencionalmente el uso de nombres o imágenes de
figuras públicas reales. La identidad visual combina gradientes, tipografía
editorial, iconografía e imágenes originales generadas específicamente para
este proyecto académico.
