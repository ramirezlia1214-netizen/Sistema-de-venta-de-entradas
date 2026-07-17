/**
 * app.js — EntradasRD
 *
 * Responsabilidades:
 *  - Carrusel del hero
 *  - Cargar y persistir eventos en localStorage
 *  - Renderizar la grilla de eventos según búsqueda / filtro / orden / favoritos
 *  - Controlar el checkout de 4 pasos: Datos → Entradas → Pago → Confirmación
 *  - Validar cada paso del formulario
 *  - Guardar el historial de compras en localStorage
 */

(function () {
  "use strict";

  /* ---------- Claves de almacenamiento local ---------- */
  const CLAVE_EVENTOS = "entradasrd_eventos";
  const CLAVE_FAVORITOS = "entradasrd_favoritos";
  const CLAVE_ORDENES = "entradasrd_ordenes";
  const CLAVE_USUARIOS = "entradasrd_usuarios";
  const CLAVE_SESION = "entradasrd_sesion";

  /* ---------- Estado en memoria ---------- */
  let eventos = [];
  let favoritos = [];
  let ordenes = [];
  let usuarios = [];
  let sesionActual = null;
  let compraPendienteId = null;
  let eventoSeleccionado = null;
  let descuentoPromoAplicado = 0;
  let categoriaActiva = "todas";
  let soloFavoritos = false;
  let pasoActual = 1;
  const TOTAL_PASOS = 4;

  /* ---------- Diapositivas del hero ---------- */
  const DIAPOSITIVAS_HERO = [
    {
      eyebrow: "Plataforma oficial de venta de entradas",
      titulo: "Vive tus <span class='degradado'>mejores momentos</span>",
      subtitulo: "Compra tus entradas de forma rápida, segura y sin complicaciones."
    },
    {
      eyebrow: "Nueva temporada",
      titulo: "Los eventos <span class='degradado'>más esperados</span> del año",
      subtitulo: "Conciertos, festivales, teatro y deportes en un solo lugar."
    },
    {
      eyebrow: "Para grupos y estudiantes",
      titulo: "Descuentos <span class='degradado'>pensados para ti</span>",
      subtitulo: "Precios especiales por volumen, tipo de cliente y códigos promocionales."
    }
  ];
  let indiceHero = 0;
  let temporizadorHero = null;

  /* ---------- Utilidades ---------- */

  function formatearMoneda(valor) {
    return "RD$ " + valor.toLocaleString("es-DO", { maximumFractionDigits: 0 });
  }

  function formatearFecha(fechaISO) {
    const [anio, mes, dia] = fechaISO.split("-");
    const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    return `${dia} ${meses[parseInt(mes, 10) - 1]} ${anio}`;
  }

  function anunciar(mensaje) {
    const region = document.getElementById("region-anuncios");
    if (region) region.textContent = mensaje;
  }

  function mostrarToast(mensaje) {
    const toast = document.getElementById("toast");
    toast.textContent = mensaje;
    toast.hidden = false;
    clearTimeout(toast._temporizador);
    toast._temporizador = setTimeout(() => { toast.hidden = true; }, 3200);
  }

  function generarCodigoOrden() {
    const azar = Math.random().toString(36).substring(2, 7).toUpperCase();
    return "RD-" + Date.now().toString().slice(-6) + "-" + azar;
  }

  /* ---------- Persistencia ---------- */

  function cargarEventos() {
    const guardado = localStorage.getItem(CLAVE_EVENTOS);
    if (guardado) {
      try {
        const eventosGuardados = JSON.parse(guardado);
        // Incorpora campos nuevos del catálogo (como las imágenes) sin perder
        // la disponibilidad que el navegador ya tenga guardada.
        eventos = eventosGuardados.map((evento) => ({
          ...EVENTOS_INICIALES.find((inicial) => inicial.id === evento.id),
          ...evento
        }));
        guardarEventos();
        return;
      } catch (e) {
        console.warn("No se pudo leer el catálogo guardado, se reinicia.", e);
      }
    }
    eventos = JSON.parse(JSON.stringify(EVENTOS_INICIALES));
    guardarEventos();
  }

  function guardarEventos() {
    localStorage.setItem(CLAVE_EVENTOS, JSON.stringify(eventos));
  }

  function cargarFavoritos() {
    const guardado = localStorage.getItem(CLAVE_FAVORITOS);
    favoritos = guardado ? JSON.parse(guardado) : [];
  }

  function guardarFavoritos() {
    localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(favoritos));
  }

  function cargarOrdenes() {
    const guardado = localStorage.getItem(CLAVE_ORDENES);
    ordenes = guardado ? JSON.parse(guardado) : [];
  }

  function guardarOrdenes() {
    localStorage.setItem(CLAVE_ORDENES, JSON.stringify(ordenes));
  }

  function cargarUsuarios() {
    const guardado = localStorage.getItem(CLAVE_USUARIOS);
    usuarios = guardado ? JSON.parse(guardado) : [];
  }

  function guardarUsuarios() {
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios));
  }

  function cargarSesion() {
    const guardado = localStorage.getItem(CLAVE_SESION);
    sesionActual = guardado ? JSON.parse(guardado) : null;
  }

  function guardarSesion() {
    if (sesionActual) {
      localStorage.setItem(CLAVE_SESION, JSON.stringify(sesionActual));
    } else {
      localStorage.removeItem(CLAVE_SESION);
    }
  }

  /* ---------- Hero / carrusel ---------- */

  function renderizarHero() {
    const slide = DIAPOSITIVAS_HERO[indiceHero];
    document.querySelector(".hero__eyebrow").textContent = slide.eyebrow;
    document.querySelector(".hero__titulo").innerHTML = slide.titulo;
    document.getElementById("hero-subtitulo").textContent = slide.subtitulo;

    const puntos = document.getElementById("hero-puntos");
    puntos.innerHTML = "";
    DIAPOSITIVAS_HERO.forEach((_, i) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.setAttribute("role", "tab");
      boton.setAttribute("aria-selected", i === indiceHero ? "true" : "false");
      boton.setAttribute("aria-label", `Ir a la diapositiva ${i + 1}`);
      boton.addEventListener("click", () => irADiapositiva(i));
      puntos.appendChild(boton);
    });
  }

  function irADiapositiva(indice) {
    indiceHero = (indice + DIAPOSITIVAS_HERO.length) % DIAPOSITIVAS_HERO.length;
    renderizarHero();
    reiniciarAutoavanceHero();
  }

  function reiniciarAutoavanceHero() {
    clearInterval(temporizadorHero);
    temporizadorHero = setInterval(() => irADiapositiva(indiceHero + 1), 6000);
  }

  /* ---------- Renderizado de la grilla ---------- */

  function obtenerEventosFiltrados() {
    const texto = document.getElementById("input-busqueda").value.trim().toLowerCase();
    const orden = document.getElementById("select-orden").value;

    let lista = eventos.filter((ev) => {
      const coincideTexto =
        !texto ||
        ev.nombre.toLowerCase().includes(texto) ||
        ev.recinto.toLowerCase().includes(texto);
      const coincideCategoria = categoriaActiva === "todas" || ev.categoria === categoriaActiva;
      const coincideFavorito = !soloFavoritos || favoritos.includes(ev.id);
      return coincideTexto && coincideCategoria && coincideFavorito;
    });

    lista.sort((a, b) => {
      if (orden === "precio-asc") return a.precio - b.precio;
      if (orden === "precio-desc") return b.precio - a.precio;
      return a.fecha.localeCompare(b.fecha);
    });

    return lista;
  }

  function crearTarjetaEvento(ev) {
    const esFavorito = favoritos.includes(ev.id);
    const disponibilidadBaja = ev.disponibles > 0 && ev.disponibles <= 10;
    const agotado = ev.disponibles === 0;

    const articulo = document.createElement("article");
    articulo.className = "tarjeta";
    articulo.dataset.id = ev.id;

    articulo.innerHTML = `
      <div class="tarjeta__visual">
        <img class="tarjeta__imagen" src="${ev.imagen}" alt="" width="1536" height="1024" loading="lazy">
        <span class="tarjeta__categoria-tag">${ev.categoria}</span>
        <button type="button" class="tarjeta__favorito" aria-pressed="${esFavorito}" aria-label="Marcar como favorito" data-id="${ev.id}">
          ${esFavorito ? "★" : "☆"}
        </button>
        <h3 class="tarjeta__nombre">${ev.nombre}</h3>
      </div>
      <div class="tarjeta__detalle">
        <p>📍 ${ev.recinto}</p>
        <p>📅 ${formatearFecha(ev.fecha)} · 🕗 ${ev.hora}</p>
      </div>
      <div class="tarjeta__pie">
        <div class="tarjeta__precio-caja">
          <span class="etiqueta">Desde</span>
          <div class="tarjeta__precio">${formatearMoneda(ev.precio)}</div>
          <div class="tarjeta__disponibilidad ${disponibilidadBaja ? "tarjeta__disponibilidad--baja" : ""}">
            ${agotado ? "Agotado" : ev.disponibles + " disponibles"}
          </div>
        </div>
        <button type="button" class="btn btn--primario" data-id="${ev.id}" ${agotado ? "disabled" : ""}>
          ${agotado ? "Agotado" : "Comprar"}
        </button>
      </div>
    `;
    return articulo;
  }

  function renderizarGrilla() {
    const grilla = document.getElementById("eventos");
    const info = document.getElementById("resultado-info");
    const lista = obtenerEventosFiltrados();

    grilla.innerHTML = "";

    if (lista.length === 0) {
      grilla.innerHTML = `<div class="tarjeta__vacio">No encontramos eventos con esos filtros. Probá con otra búsqueda.</div>`;
      info.textContent = "0 eventos encontrados";
      return;
    }

    lista.forEach((ev) => grilla.appendChild(crearTarjetaEvento(ev)));
    info.textContent = `${lista.length} evento${lista.length === 1 ? "" : "s"} encontrado${lista.length === 1 ? "" : "s"}`;
  }

  /* ---------- Favoritos ---------- */

  function alternarFavorito(id) {
    const indice = favoritos.indexOf(id);
    if (indice === -1) {
      favoritos.push(id);
      anunciar("Evento agregado a favoritos");
    } else {
      favoritos.splice(indice, 1);
      anunciar("Evento quitado de favoritos");
    }
    guardarFavoritos();
    renderizarGrilla();
  }

  /* ---------- Checkout: navegación entre pasos ---------- */

  function irAPaso(numero) {
    if (numero === 2) {
      document.getElementById("ayuda-disponibles").textContent =
        `Quedan ${eventoSeleccionado.disponibles} entradas disponibles (máximo 10 por compra).`;
      document.getElementById("input-cantidad").max = Math.min(10, eventoSeleccionado.disponibles);
      document.getElementById("modal-evento-resumen").innerHTML = `
        <img class="modal__evento-imagen" src="${eventoSeleccionado.imagen}" alt="" width="1536" height="1024">
        <div>
          <h3>${eventoSeleccionado.nombre}</h3>
          <p>${formatearFecha(eventoSeleccionado.fecha)} · ${eventoSeleccionado.recinto}</p>
        </div>
      `;
    }
    if (numero === 3) {
      actualizarResumenTotales();
    }
    if (numero === 4) {
      renderizarResumenConfirmacion();
    }

    document.querySelectorAll(".paso").forEach((el) => {
      el.hidden = el.dataset.paso !== String(numero);
    });
    document.querySelectorAll(".paso-nav").forEach((el) => {
      const n = parseInt(el.dataset.pasoNav, 10);
      el.classList.toggle("paso-nav--activo", n === numero);
      el.classList.toggle("paso-nav--completo", n < numero);
    });

    pasoActual = numero;
    document.querySelector(".modal--compra").scrollTop = 0;
  }

  function validarPaso(numero) {
    limpiarErroresFormulario();

    if (numero === 1) {
      let esValido = true;
      const nombre = document.getElementById("input-nombre").value.trim();
      if (nombre.length < 3) {
        document.getElementById("error-nombre").textContent = "Ingresá tu nombre completo (mínimo 3 caracteres).";
        esValido = false;
      }
      const email = document.getElementById("input-email").value.trim();
      const patronEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!patronEmail.test(email)) {
        document.getElementById("error-email").textContent = "Ingresá un correo electrónico válido.";
        esValido = false;
      }
      const telefono = document.getElementById("input-telefono").value.trim();
      const patronTelefono = /^[\d\s\-()+]{7,15}$/;
      if (!patronTelefono.test(telefono)) {
        document.getElementById("error-telefono").textContent = "Ingresá un teléfono válido (7 a 15 dígitos).";
        esValido = false;
      }
      if (!document.getElementById("check-terminos").checked) {
        document.getElementById("error-terminos").textContent = "Debés aceptar los términos para continuar.";
        esValido = false;
      }
      return esValido;
    }

    if (numero === 2) {
      const cantidad = parseInt(document.getElementById("input-cantidad").value, 10);
      if (!cantidad || cantidad < 1 || cantidad > eventoSeleccionado.disponibles) {
        document.getElementById("error-cantidad").textContent =
          `Ingresá una cantidad entre 1 y ${eventoSeleccionado.disponibles}.`;
        return false;
      }
      return true;
    }

    if (numero === 3) {
      const metodoElegido = document.querySelector('input[name="metodo-pago"]:checked');
      if (!metodoElegido) {
        document.getElementById("error-pago").textContent = "Seleccioná un método de pago para continuar.";
        return false;
      }
      return true;
    }

    return true;
  }

  function limpiarErroresFormulario() {
    ["cantidad", "nombre", "email", "telefono", "terminos", "pago"].forEach((campo) => {
      const el = document.getElementById("error-" + campo);
      if (el) el.textContent = "";
    });
  }

  /* ---------- Modal de compra ---------- */

  function renderizarMetodosPago() {
    const contenedor = document.getElementById("lista-metodos-pago");
    contenedor.innerHTML = METODOS_PAGO.map((metodo, i) => `
      <label class="metodo-pago">
        <input type="radio" name="metodo-pago" value="${metodo.id}" ${i === 0 ? "" : ""}>
        <span class="metodo-pago__icono" aria-hidden="true">${metodo.icono}</span>
        ${metodo.etiqueta}
      </label>
    `).join("");
  }

  function abrirModalCompra(id) {
    eventoSeleccionado = eventos.find((ev) => ev.id === id);
    if (!eventoSeleccionado) return;

    if (!sesionActual) {
      compraPendienteId = id;
      abrirModalCuenta();
      mostrarToast("Iniciá sesión o registrate para comprar entradas.");
      return;
    }

    descuentoPromoAplicado = 0;
    document.getElementById("form-compra").reset();
    document.getElementById("input-promo").value = "";
    document.getElementById("mensaje-promo").textContent = "";
    document.getElementById("input-cantidad").value = 1;
    document.getElementById("form-evento-id").value = id;
    limpiarErroresFormulario();
    renderizarMetodosPago();

    if (sesionActual) {
      document.getElementById("input-nombre").value = sesionActual.nombre;
      document.getElementById("input-email").value = sesionActual.email;
    }

    document.getElementById("modal-compra").hidden = false;
    irAPaso(1);
    document.getElementById("input-nombre").focus();
  }

  function cerrarModalCompra() {
    document.getElementById("modal-compra").hidden = true;
    eventoSeleccionado = null;
  }

  function cambiarCantidad(delta) {
    const input = document.getElementById("input-cantidad");
    let valor = parseInt(input.value, 10) || 1;
    const max = parseInt(input.max, 10) || 10;
    valor = Math.min(max, Math.max(1, valor + delta));
    input.value = valor;
  }

  function aplicarPromo() {
    const codigo = document.getElementById("input-promo").value.trim().toUpperCase();
    const mensaje = document.getElementById("mensaje-promo");

    if (!codigo) {
      descuentoPromoAplicado = 0;
      mensaje.textContent = "";
      return;
    }

    if (CODIGOS_PROMO.hasOwnProperty(codigo)) {
      descuentoPromoAplicado = CODIGOS_PROMO[codigo];
      mensaje.textContent = `Código válido: ${Math.round(descuentoPromoAplicado * 100)}% de descuento aplicado.`;
      mensaje.style.color = "var(--exito)";
    } else {
      descuentoPromoAplicado = 0;
      mensaje.textContent = "Código no válido.";
      mensaje.style.color = "var(--error)";
    }
  }

  function calcularTotales() {
    if (!eventoSeleccionado) return { subtotal: 0, descuento: 0, itbis: 0, total: 0, etiqueta: "" };

    const cantidad = parseInt(document.getElementById("input-cantidad").value, 10) || 1;
    const subtotal = eventoSeleccionado.precio * cantidad;

    const tipoCliente = document.getElementById("select-tipo-cliente").value;
    const descuentoCliente = DESCUENTO_TIPO_CLIENTE[tipoCliente] || 0;
    const descuentoVolumen =
      cantidad >= DESCUENTO_POR_CANTIDAD.cantidadMinima ? DESCUENTO_POR_CANTIDAD.porcentaje : 0;

    // Los tres descuentos (tipo de cliente, volumen, código promo) no se
    // acumulan entre sí: siempre se aplica el mayor de los tres.
    const opciones = [
      { porcentaje: descuentoCliente, etiqueta: `Descuento cliente ${tipoCliente}` },
      { porcentaje: descuentoVolumen, etiqueta: `Descuento por volumen (${cantidad}+ entradas)` },
      { porcentaje: descuentoPromoAplicado, etiqueta: "Descuento por código promocional" }
    ];
    const mejor = opciones.reduce((max, actual) => (actual.porcentaje > max.porcentaje ? actual : max));

    const descuento = Math.round(subtotal * mejor.porcentaje);
    const baseImponible = subtotal - descuento;
    const itbis = Math.round(baseImponible * PORCENTAJE_ITBIS);
    const total = baseImponible + itbis;

    return { subtotal, descuento, itbis, total, etiqueta: mejor.etiqueta, cantidad, tipoCliente };
  }

  function actualizarResumenTotales() {
    const { subtotal, descuento, itbis, total, etiqueta } = calcularTotales();
    document.getElementById("resumen-subtotal").textContent = formatearMoneda(subtotal);
    document.getElementById("resumen-itbis").textContent = formatearMoneda(itbis);
    document.getElementById("resumen-total").textContent = formatearMoneda(total);

    const filaDescuento = document.getElementById("fila-descuento");
    if (descuento > 0) {
      filaDescuento.hidden = false;
      document.getElementById("etiqueta-descuento").textContent = etiqueta;
      document.getElementById("resumen-descuento").textContent = "− " + formatearMoneda(descuento);
    } else {
      filaDescuento.hidden = true;
    }
  }

  function renderizarResumenConfirmacion() {
    const { subtotal, descuento, itbis, total, cantidad } = calcularTotales();
    const metodoElegido = document.querySelector('input[name="metodo-pago"]:checked');
    const metodo = METODOS_PAGO.find((m) => m.id === (metodoElegido ? metodoElegido.value : ""));
    const nombre = document.getElementById("input-nombre").value.trim();

    document.getElementById("resumen-confirmacion").innerHTML = `
      <div class="fila"><span>Evento</span><strong>${eventoSeleccionado.nombre}</strong></div>
      <div class="fila"><span>Fecha</span><span>${formatearFecha(eventoSeleccionado.fecha)}</span></div>
      <div class="fila"><span>Comprador</span><span>${nombre}</span></div>
      <div class="fila"><span>Entradas</span><span>${cantidad}</span></div>
      <div class="fila"><span>Método de pago</span><span>${metodo ? metodo.icono + " " + metodo.etiqueta : "—"}</span></div>
      <div class="fila"><span>Subtotal</span><span>${formatearMoneda(subtotal)}</span></div>
      ${descuento > 0 ? `<div class="fila"><span>Descuento</span><span>− ${formatearMoneda(descuento)}</span></div>` : ""}
      <div class="fila"><span>ITBIS (18%)</span><span>${formatearMoneda(itbis)}</span></div>
      <div class="fila fila--total"><span>Total</span><strong>${formatearMoneda(total)}</strong></div>
    `;
  }

  /* ---------- Confirmar compra ---------- */

  function procesarCompra(evento) {
    evento.preventDefault();
    if (!eventoSeleccionado || !validarPaso(1) || !validarPaso(2) || !validarPaso(3)) return;

    const { subtotal, descuento, itbis, total, cantidad, tipoCliente } = calcularTotales();
    const metodoElegido = document.querySelector('input[name="metodo-pago"]:checked');
    const metodo = METODOS_PAGO.find((m) => m.id === (metodoElegido ? metodoElegido.value : ""));

    eventoSeleccionado.disponibles -= cantidad;
    guardarEventos();

    const orden = {
      codigo: generarCodigoOrden(),
      eventoId: eventoSeleccionado.id,
      eventoNombre: eventoSeleccionado.nombre,
      fechaEvento: eventoSeleccionado.fecha,
      recinto: eventoSeleccionado.recinto,
      cantidad,
      tipoCliente,
      metodoPago: metodo ? metodo.etiqueta : "—",
      subtotal,
      descuento,
      itbis,
      total,
      comprador: {
        nombre: document.getElementById("input-nombre").value.trim(),
        email: document.getElementById("input-email").value.trim(),
        telefono: document.getElementById("input-telefono").value.trim()
      },
      usuario: sesionActual ? sesionActual.email : null,
      fechaCompra: new Date().toISOString()
    };

    ordenes.unshift(orden);
    guardarOrdenes();

    cerrarModalCompra();
    mostrarPantallaExito(orden);
    renderizarGrilla();
  }

  function mostrarPantallaExito(orden) {
    const contenedor = document.getElementById("contenido-ticket");
    contenedor.innerHTML = `
      <div class="exito">
        <div class="exito__check" aria-hidden="true">✓</div>
        <h2>¡Compra exitosa!</h2>
        <p class="exito__sub">Gracias por tu compra, ${orden.comprador.nombre.split(" ")[0]}. Hemos enviado los detalles a tu correo electrónico.</p>

        <div class="exito__resumen">
          <div class="titulo-caja">Resumen de tu compra</div>
          <div class="fila"><span>Evento</span><strong>${orden.eventoNombre}</strong></div>
          <div class="fila"><span>Fecha</span><span>${formatearFecha(orden.fechaEvento)}</span></div>
          <div class="fila"><span>Entradas</span><span>${orden.cantidad}</span></div>
          <div class="fila"><span>Código de orden</span><span>${orden.codigo}</span></div>
          <div class="fila"><span>Subtotal</span><span>${formatearMoneda(orden.subtotal)}</span></div>
          ${orden.descuento > 0 ? `<div class="fila"><span>Descuento</span><span>− ${formatearMoneda(orden.descuento)}</span></div>` : ""}
          <div class="fila"><span>ITBIS (18%)</span><span>${formatearMoneda(orden.itbis)}</span></div>
          <div class="fila fila--total"><span>Total</span><strong>${formatearMoneda(orden.total)}</strong></div>
        </div>

        <div class="exito__acciones">
          <button type="button" class="btn btn--secundario" id="btn-descargar-comprobante">⬇ Descargar comprobante</button>
          <button type="button" class="btn btn--primario" id="btn-volver-inicio">Volver al inicio</button>
        </div>
      </div>
    `;

    document.getElementById("btn-volver-inicio").addEventListener("click", () => {
      document.getElementById("modal-ticket").hidden = true;
    });
    document.getElementById("btn-descargar-comprobante").addEventListener("click", () => descargarComprobante(orden));

    document.getElementById("modal-ticket").hidden = false;
  }

  function descargarComprobante(orden) {
    const texto = [
      "EntradasRD — Comprobante de compra",
      "-----------------------------------",
      `Código de orden: ${orden.codigo}`,
      `Evento: ${orden.eventoNombre}`,
      `Fecha del evento: ${formatearFecha(orden.fechaEvento)}`,
      `Recinto: ${orden.recinto}`,
      `Entradas: ${orden.cantidad}`,
      `Comprador: ${orden.comprador.nombre}`,
      `Correo: ${orden.comprador.email}`,
      `Método de pago: ${orden.metodoPago}`,
      `Subtotal: ${formatearMoneda(orden.subtotal)}`,
      orden.descuento > 0 ? `Descuento: -${formatearMoneda(orden.descuento)}` : null,
      `ITBIS (18%): ${formatearMoneda(orden.itbis)}`,
      `Total pagado: ${formatearMoneda(orden.total)}`,
      "-----------------------------------",
      "Este comprobante es parte de un proyecto académico."
    ].filter(Boolean).join("\n");

    const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `comprobante-${orden.codigo}.txt`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }

  /* ---------- Historial de compras ---------- */

  function renderizarHistorial() {
    const lista = document.getElementById("lista-historial");
    lista.innerHTML = "";

    if (ordenes.length === 0) {
      lista.innerHTML = `<p class="historial-vacio">Todavía no realizaste ninguna compra.</p>`;
      return;
    }

    ordenes.forEach((orden) => {
      const item = document.createElement("div");
      item.className = "item-historial";
      item.innerHTML = `
        <strong>${orden.eventoNombre}</strong>
        <div class="fila"><span>Código</span><span>${orden.codigo}</span></div>
        <div class="fila"><span>Entradas</span><span>${orden.cantidad}</span></div>
        <div class="fila"><span>Total</span><span>${formatearMoneda(orden.total)}</span></div>
        <div class="fila"><span>Comprado</span><span>${new Date(orden.fechaCompra).toLocaleDateString("es-DO")}</span></div>
      `;
      lista.appendChild(item);
    });
  }

  function borrarHistorial() {
    if (!confirm("¿Seguro que querés borrar todo tu historial de compras? Esta acción no se puede deshacer.")) return;
    ordenes = [];
    guardarOrdenes();
    renderizarHistorial();
  }

  /* ---------- Autenticación ---------- */

  function actualizarNavUsuario() {
    const btnCuenta = document.getElementById("btn-cuenta");
    const menuUsuario = document.getElementById("menu-usuario");
    const btnMenuUsuario = document.getElementById("btn-menu-usuario");

    if (sesionActual) {
      btnCuenta.hidden = true;
      menuUsuario.hidden = false;
      btnMenuUsuario.textContent = sesionActual.nombre;
    } else {
      btnCuenta.hidden = false;
      menuUsuario.hidden = true;
    }
  }

  function abrirModalCuenta() {
    if (sesionActual) return;
    limpiarErroresAuth();
    document.getElementById("form-login").reset();
    document.getElementById("form-registro").reset();
    alternarTabAuth("login");
    document.getElementById("modal-cuenta").hidden = false;
    document.getElementById("login-email").focus();
  }

  function cerrarModalCuenta() {
    document.getElementById("modal-cuenta").hidden = true;
    compraPendienteId = null;
  }

  function alternarTabAuth(tab) {
    const tabLogin = document.getElementById("tab-login");
    const tabRegistro = document.getElementById("tab-registro");
    const formLogin = document.getElementById("form-login");
    const formRegistro = document.getElementById("form-registro");

    limpiarErroresAuth();

    if (tab === "login") {
      tabLogin.classList.add("auth-tab--activo");
      tabLogin.setAttribute("aria-selected", "true");
      tabRegistro.classList.remove("auth-tab--activo");
      tabRegistro.setAttribute("aria-selected", "false");
      formLogin.hidden = false;
      formRegistro.hidden = true;
      document.getElementById("login-email").focus();
    } else {
      tabRegistro.classList.add("auth-tab--activo");
      tabRegistro.setAttribute("aria-selected", "true");
      tabLogin.classList.remove("auth-tab--activo");
      tabLogin.setAttribute("aria-selected", "false");
      formLogin.hidden = true;
      formRegistro.hidden = false;
      document.getElementById("registro-nombre").focus();
    }
  }

  function limpiarErroresAuth() {
    ["login-email", "login-password", "login-general", "registro-nombre", "registro-email", "registro-password", "registro-confirmar", "registro-general"].forEach((id) => {
      const el = document.getElementById("error-" + id);
      if (el) el.textContent = "";
    });
  }

  function registrarUsuario(e) {
    e.preventDefault();
    limpiarErroresAuth();

    const nombre = document.getElementById("registro-nombre").value.trim();
    const email = document.getElementById("registro-email").value.trim().toLowerCase();
    const password = document.getElementById("registro-password").value;
    const confirmar = document.getElementById("registro-confirmar").value;

    let valido = true;

    if (nombre.length < 3) {
      document.getElementById("error-registro-nombre").textContent = "Ingresá tu nombre completo (mínimo 3 caracteres).";
      valido = false;
    }

    if (!email) {
      document.getElementById("error-registro-email").textContent = "Ingresá un correo electrónico.";
      valido = false;
    }

    if (!password) {
      document.getElementById("error-registro-password").textContent = "Ingresá una contraseña.";
      valido = false;
    }

    if (password !== confirmar) {
      document.getElementById("error-registro-confirmar").textContent = "Las contraseñas no coinciden.";
      valido = false;
    }

    if (usuarios.some((u) => u.email === email)) {
      document.getElementById("error-registro-email").textContent = "Este correo ya está registrado.";
      valido = false;
    }

    if (!valido) return;

    usuarios.push({ nombre, email, password });
    guardarUsuarios();

    sesionActual = { nombre, email };
    guardarSesion();

    cerrarModalCuenta();
    actualizarNavUsuario();
    mostrarToast("Cuenta creada con éxito. ¡Bienvenido, " + nombre.split(" ")[0] + "!");

    if (compraPendienteId) {
      const id = compraPendienteId;
      compraPendienteId = null;
      abrirModalCompra(id);
    }
  }

  function iniciarSesion(e) {
    e.preventDefault();
    limpiarErroresAuth();

    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;

    if (!email) {
      document.getElementById("error-login-email").textContent = "Ingresá tu correo electrónico.";
      return;
    }
    if (!password) {
      document.getElementById("error-login-password").textContent = "Ingresá tu contraseña.";
      return;
    }

    const usuario = usuarios.find((u) => u.email === email);
    if (!usuario) {
      document.getElementById("error-login-general").textContent = "No existe una cuenta con ese correo.";
      return;
    }
    if (usuario.password !== password) {
      document.getElementById("error-login-general").textContent = "Contraseña incorrecta.";
      return;
    }

    sesionActual = { nombre: usuario.nombre, email: usuario.email };
    guardarSesion();

    cerrarModalCuenta();
    actualizarNavUsuario();
    mostrarToast("¡Bienvenido de nuevo, " + usuario.nombre.split(" ")[0] + "!");

    if (compraPendienteId) {
      const id = compraPendienteId;
      compraPendienteId = null;
      abrirModalCompra(id);
    }
  }

  function cerrarSesion() {
    sesionActual = null;
    guardarSesion();
    actualizarNavUsuario();
    mostrarToast("Sesión cerrada.");
  }

  /* ---------- Eventos de la interfaz ---------- */

  function inicializarEventos() {
    // Hero
    document.getElementById("hero-anterior").addEventListener("click", () => irADiapositiva(indiceHero - 1));
    document.getElementById("hero-siguiente").addEventListener("click", () => irADiapositiva(indiceHero + 1));

    // Filtros
    document.getElementById("input-busqueda").addEventListener("input", renderizarGrilla);
    document.getElementById("select-orden").addEventListener("change", renderizarGrilla);

    document.getElementById("pills-categoria").addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (!pill) return;
      categoriaActiva = pill.dataset.categoria;
      document.querySelectorAll(".pill").forEach((p) => p.classList.toggle("pill--activa", p === pill));
      renderizarGrilla();
    });

    document.getElementById("btn-favoritos").addEventListener("click", () => {
      soloFavoritos = !soloFavoritos;
      document.getElementById("btn-favoritos").setAttribute("aria-pressed", String(soloFavoritos));
      renderizarGrilla();
    });

    // Grilla
    document.getElementById("eventos").addEventListener("click", (evento) => {
      const botonFavorito = evento.target.closest(".tarjeta__favorito");
      if (botonFavorito) {
        alternarFavorito(botonFavorito.dataset.id);
        return;
      }
      const botonComprar = evento.target.closest("button[data-id]");
      if (botonComprar && !botonComprar.disabled) {
        abrirModalCompra(botonComprar.dataset.id);
      }
    });

    // Modal de compra
    document.getElementById("btn-cerrar-modal").addEventListener("click", cerrarModalCompra);
    document.getElementById("modal-compra").addEventListener("click", (e) => {
      if (e.target.id === "modal-compra") cerrarModalCompra();
    });

    document.getElementById("form-compra").addEventListener("click", (e) => {
      const botonSiguiente = e.target.closest(".boton-siguiente");
      if (botonSiguiente) {
        const destino = parseInt(botonSiguiente.dataset.siguiente, 10);
        if (validarPaso(pasoActual)) irAPaso(destino);
        return;
      }
      const botonAtras = e.target.closest(".boton-atras");
      if (botonAtras) {
        irAPaso(parseInt(botonAtras.dataset.atras, 10));
      }
    });

    document.getElementById("btn-menos").addEventListener("click", () => cambiarCantidad(-1));
    document.getElementById("btn-mas").addEventListener("click", () => cambiarCantidad(1));
    document.getElementById("btn-aplicar-promo").addEventListener("click", aplicarPromo);
    document.getElementById("form-compra").addEventListener("submit", procesarCompra);

    // Modal de éxito
    document.getElementById("btn-cerrar-ticket").addEventListener("click", () => {
      document.getElementById("modal-ticket").hidden = true;
    });

    // Mis entradas / cuenta
    document.getElementById("btn-mis-entradas").addEventListener("click", () => {
      renderizarHistorial();
      document.getElementById("modal-historial").hidden = false;
    });
    document.getElementById("btn-cerrar-historial").addEventListener("click", () => {
      document.getElementById("modal-historial").hidden = true;
    });
    document.getElementById("btn-borrar-historial").addEventListener("click", borrarHistorial);

    document.getElementById("btn-cuenta").addEventListener("click", abrirModalCuenta);

    // Modal de cuenta (autenticación)
    document.getElementById("btn-cerrar-cuenta").addEventListener("click", cerrarModalCuenta);
    document.getElementById("modal-cuenta").addEventListener("click", (e) => {
      if (e.target.id === "modal-cuenta") cerrarModalCuenta();
    });
    document.getElementById("tab-login").addEventListener("click", () => alternarTabAuth("login"));
    document.getElementById("tab-registro").addEventListener("click", () => alternarTabAuth("registro"));
    document.getElementById("form-registro").addEventListener("submit", registrarUsuario);
    document.getElementById("form-login").addEventListener("submit", iniciarSesion);

    // Menú de usuario
    document.getElementById("btn-menu-usuario").addEventListener("click", () => {
      const panel = document.querySelector(".menu-usuario__panel");
      const estaAbierto = !panel.hidden;
      panel.hidden = !panel.hidden;
      document.getElementById("btn-menu-usuario").setAttribute("aria-expanded", String(!estaAbierto));
    });
    document.getElementById("btn-cerrar-sesion").addEventListener("click", cerrarSesion);
    document.getElementById("btn-mis-entradas-menu").addEventListener("click", () => {
      document.querySelector(".menu-usuario__panel").hidden = true;
      renderizarHistorial();
      document.getElementById("modal-historial").hidden = false;
    });

    // Cerrar menú usuario al hacer clic fuera
    document.addEventListener("click", (e) => {
      const menu = document.getElementById("menu-usuario");
      if (menu.hidden) return;
      if (!menu.contains(e.target)) {
        document.querySelector(".menu-usuario__panel").hidden = true;
        document.getElementById("btn-menu-usuario").setAttribute("aria-expanded", "false");
      }
    });

    // Cerrar modales con Escape
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      document.getElementById("modal-compra").hidden = true;
      document.getElementById("modal-ticket").hidden = true;
      document.getElementById("modal-historial").hidden = true;
      cerrarModalCuenta();
      document.querySelector(".menu-usuario__panel").hidden = true;
      document.getElementById("btn-menu-usuario").setAttribute("aria-expanded", "false");
    });
  }

  /* ---------- Inicio de la aplicación ---------- */

  function iniciar() {
    cargarEventos();
    cargarFavoritos();
    cargarOrdenes();
    cargarUsuarios();
    cargarSesion();
    actualizarNavUsuario();
    inicializarEventos();
    renderizarGrilla();
    renderizarHero();
    reiniciarAutoavanceHero();
  }

  document.addEventListener("DOMContentLoaded", iniciar);
})();
