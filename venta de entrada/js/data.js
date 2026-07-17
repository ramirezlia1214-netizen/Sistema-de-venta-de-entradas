/**
 * data.js
 * Catálogo base de eventos disponibles en EntradasRD.
 * Todos los artistas, festivales y recintos son ficticios (creados para
 * este proyecto académico) para no usar nombres ni imágenes de figuras
 * públicas reales.
 * Estos datos se cargan en localStorage la primera vez que se abre la app,
 * y desde ahí se van actualizando (por ejemplo, al descontar entradas vendidas).
 */

const EVENTOS_INICIALES = [
	{
		id: "EV-101",
		nombre: "Kairo Beats: Tour Fuego",
		categoria: "urbano",
		recinto: "Arena Costa Verde",
		fecha: "2026-09-19",
		hora: "21:00",
		precio: 2200,
		disponibles: 300,
		imagen: "assets/images/kairo-beats.jpg",
		icono: "🔥",
		descripcion: "La estrella urbana del momento presenta su gira más grande.",
	},
	{
		id: "EV-102",
		nombre: "Alma Errante — Cerrando Ciclos",
		categoria: "urbano",
		recinto: "Estadio Quisqueya",
		fecha: "2026-08-14",
		hora: "20:00",
		precio: 1800,
		disponibles: 250,
		imagen: "assets/images/alma-errante.jpg",
		icono: "🎤",
		descripcion:
			"El cuarteto que marcó una generación regresa con su gira de despedida.",
	},
	{
		id: "EV-103",
		nombre: "Festival Sabor Nacional 2026",
		categoria: "festival",
		recinto: "Malecón Centro",
		fecha: "2026-09-25",
		hora: "16:00",
		precio: 1800,
		disponibles: 500,
		imagen: "assets/images/festival-sabor.jpg",
		icono: "🎉",
		descripcion: "Un día completo de música, gastronomía y artistas invitados.",
	},
	{
		id: "EV-104",
		nombre: "Romeo y Julieta",
		categoria: "teatro",
		recinto: "Sala Principal — Bellas Artes",
		fecha: "2026-08-20",
		hora: "19:00",
		precio: 850,
		disponibles: 30,
		imagen: "assets/images/romeo-julieta.jpg",
		icono: "🎭",
		descripcion:
			"Clásico de Shakespeare puesto en escena por la compañía local.",
	},
	{
		id: "EV-105",
		nombre: "Final de Copa Metropolitana",
		categoria: "deportivo",
		recinto: "Estadio Olímpico",
		fecha: "2026-09-02",
		hora: "17:30",
		precio: 1500,
		disponibles: 120,
		imagen: "assets/images/final-copa.jpg",
		icono: "⚽",
		descripcion:
			"El partido decisivo del torneo local, con entrada general y palcos.",
	},
	{
		id: "EV-106",
		nombre: "Cine Bajo las Estrellas",
		categoria: "cine",
		recinto: "Parque del Este",
		fecha: "2026-08-09",
		hora: "19:30",
		precio: 400,
		disponibles: 60,
		imagen: "assets/images/cine-estrellas.jpg",
		icono: "🎬",
		descripcion:
			"Función especial al aire libre con clásicos del cine dominicano.",
	},
	{
		id: "EV-107",
		nombre: "Noche de Rock Sinfónico",
		categoria: "concierto",
		recinto: "Teatro Nacional",
		fecha: "2026-08-28",
		hora: "20:00",
		precio: 1200,
		disponibles: 48,
		imagen: "assets/images/rock-sinfonico.jpg",
		icono: "🎸",
		descripcion: "Una orquesta completa versiona los grandes himnos del rock.",
	},
	{
		id: "EV-108",
		nombre: "Estreno: Horizonte Lejano",
		categoria: "cine",
		recinto: "Multicine Plaza",
		fecha: "2026-08-16",
		hora: "20:15",
		precio: 350,
		disponibles: 90,
		imagen: "assets/images/horizonte-lejano.jpg",
		icono: "🍿",
		descripcion: "Preestreno exclusivo de la película más esperada del año.",
	},
]

// Códigos promocionales válidos: porcentaje de descuento sobre el subtotal.
const CODIGOS_PROMO = {
	ESTUDIANTE10: 0.1,
	TAQUILLA15: 0.15,
	BIENVENIDA5: 0.05,
}

// Descuento automático por volumen (no se combina con el resto).
const DESCUENTO_POR_CANTIDAD = {
	cantidadMinima: 5,
	porcentaje: 0.15,
}

// Descuento según el tipo de cliente (se compara con el resto de descuentos
// y se aplica el mayor; no se acumulan entre sí).
const DESCUENTO_TIPO_CLIENTE = {
	general: 0,
	estudiante: 0.1,
	vip: 0.2,
}

// ITBIS (impuesto sobre bienes y servicios) aplicado sobre el monto ya
// descontado, como en cualquier venta formal en República Dominicana.
const PORCENTAJE_ITBIS = 0.18

// Métodos de pago disponibles en el simulador de compra.
const METODOS_PAGO = [
	{ id: "tarjeta", etiqueta: "Tarjeta de crédito o débito", icono: "💳" },
	{ id: "transferencia", etiqueta: "Transferencia bancaria", icono: "🏦" },
	{ id: "taquilla", etiqueta: "Pago en taquilla física", icono: "🏧" },
]
