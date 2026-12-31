import {
	active,
	book,
	capacity,
	costs,
	products,
	type Game,
	type Entry,
	type Command,
} from "../core/index.ts";
import { scene } from "./scene.ts";
const el = (id: string) => document.getElementById(id) as HTMLElement;
const money = (n: number) =>
	(n / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
let pending: (Command & { revision: number; tick: number }) | undefined;
let state: Game, entries: Entry[], view: ReturnType<typeof scene>;
let selected = 1,
	tab = 0,
	product = 1,
	qty = 5,
	busy = false,
	timer = 0;
function notify(message: string) {
	const toast = el("toast");
	toast.textContent = message;
	toast.className = "show";
	clearTimeout(timer);
	timer = window.setTimeout(() => {
		toast.className = "";
	}, 3200);
}
function choose(id: number, focus = true) {
	selected = id;
	tab = 0;
	if (focus) view.focus(state.plots[id].district);
	render(true);
}
const row = (label: string, value: string) =>
	`<div class="line"><span>${label}</span><b>${value}</b></div>`;
const button = (action: string, label: string, value = 0, cls = "wide") =>
	`<button class="${cls}" data-action="${action}" data-value="${value}">${label}</button>`;
const card = (title: string, text: string) =>
	`<div class="card"><b>${title}</b><p>${text}</p></div>`;
function parcel() {
	const p = state.plots[selected],
		d = state.city.districts[p.district];
	const status = p.letOut
		? "Cedido"
		: p.owned
			? "En propiedad"
			: p.until > 0
				? "Alquilado"
				: p.until === -1
					? "Licencia móvil"
					: "Disponible";
	let html = `<small>${d.street} · Nº ${(selected % 3) + 1} · ${status}</small><h1>${p.site === "Carrito" ? "Carrito de pan" : p.site}</h1>`;
	html +=
		'<div class="row">' +
		state.plots
			.map((a, i) =>
				a.district === p.district
					? `<button data-id="${i}" class="${selected === i ? "active" : ""}">${(i % 3) + 1} · ${a.site}</button>`
					: "",
			)
			.join("") +
		"</div>";
	if (p.until > 0)
		html += `<p>Quedan ${p.until - state.tick} h de contrato. ${p.owned ? "" : "Las obras pasan al propietario al terminar."}</p>`;
	if (!p.letOut) {
		if (!active(p))
			html +=
				button("mover", "Traer el carrito", 0, "primary wide") +
				button("alquilar", "Alquilar 3 días · 9 €");
		if (!p.owned && p.until >= 0)
			html += button("adquirir", `Comprar suelo · ${money(p.value)}`);
		if (active(p) && p.site === "Solar") {
			html +=
				"<h2>Construir</h2><p>El huerto produce trigo. El obrador convierte cada trigo en un pan. La tienda mejora las ventas.</p>";
			for (const [name, price] of Object.entries(costs))
				html += button(name, `${name} · ${money(price)}`);
			html += button(
				"ceder",
				`${p.owned ? "Arrendar" : "Subalquilar"} a un negocio local`,
			);
		}
		if (p.site === "Carrito" || p.site === "Tienda") {
			html +=
				row("Pan disponible", `${state.firms[0].stock[1]} uds.`) +
				row("Precio por unidad", money(state.price));
			html +=
				'<div class="row">' +
				button("precio", "− 0,25 €", Math.max(100, state.price - 25), "lime") +
				button("precio", "+ 0,25 €", Math.min(800, state.price + 25), "lime") +
				"</div>";
			html +=
				'<button class="wide primary" data-tab="1">Reponer en el mercado →</button>';
		}
		if (p.site !== "Solar" && p.site !== "Carrito") {
			html += row("Nivel", `${p.level} / 3`);
			if (p.site !== "Tienda")
				html += `<p>Hasta ${p.level * (p.district === (p.site === "Huerto" ? 3 : 2) ? 4 : 2)} uds./h · ${p.site === "Huerto" ? "0,19" : "0,29"} €/ud. Se pausa con menos de 10 €.</p>`;
			if (p.level < 3)
				html += button("mejorar", `Ampliar · ${money(2200 * p.level)}`);
		}
		if (p.owned && !state.loan)
			html +=
				card(
					"Crédito con garantía",
					"Recibe 40 € con este solar como garantía. Devuelve 44 € en 5 días. Embargos desactivados.",
				) + button("credito", "Solicitar 40 €");
	}
	const sites = state.plots.map((a) => a.site);
	html += card(
		"Tu próximo objetivo",
		!state.sales
			? "Vende tu primer pan. Cada 10 segundos pasa una hora. Arrastra para girar y toca un solar para explorar."
			: !state.firms[0].stock[1]
				? "Compra pan en Mercado para seguir vendiendo."
				: !sites.includes("Huerto")
					? "Alquila un solar en Vega Sur y construye un huerto."
					: !sites.includes("Obrador")
						? "Construye un obrador en El Astillero para hornear tu trigo."
						: !sites.includes("Tienda")
							? "Abre una tienda en Las Acacias."
							: "Cadena completa. Amplía tus locales y compara los márgenes.",
	);
	return (
		html +
		row("Población", String(d.population)) +
		row("Renta relativa", `${d.wealth} %`) +
		row("Panes vendidos", String(state.sales))
	);
}
function market() {
	const f = state.firms[0];
	let html =
		"<small>Almacén central · Lima</small><h1>Mercado</h1>" +
		row("Ocupación", `${f.stock[0] + f.stock[1]} / ${capacity(state)}`);
	html +=
		'<div class="row">' +
		products
			.map(
				(name, i) =>
					`<button data-product="${i}" class="${i === product ? "active" : ""}">${name} · ${f.stock[i]}</button>`,
			)
			.join("") +
		"</div><p>Elige la cantidad. El total incluye el transporte desde o hasta el almacén.</p>";
	html +=
		'<div class="row">' +
		[1, 5, 10, 20]
			.map(
				(n) =>
					`<button class="${qty === n ? "lime" : ""}" data-qty="${n}">${n}</button>`,
			)
			.join("") +
		"</div>";
	for (const buy of [true, false]) {
		const offers = book(state, product, buy);
		html += `<h2>${buy ? "En venta" : "Compradores"}</h2>`;
		let quantityLeft = qty,
			total = 0;
		for (const o of offers) {
			const n = Math.min(quantityLeft, o.qty);
			total += n * o.net;
			quantityLeft -= n;
			html += row(
				`${state.firms[o.id].name} · ${o.qty} uds.`,
				money(o.price) + (buy ? " + " : " − ") + money(o.fee),
			);
		}
		html += quantityLeft
			? "<p>Sin volumen suficiente</p>"
			: button(
					buy ? "comprar" : "vender",
					`${(buy ? "Comprar " : "Vender ") + qty} · ${money(total)}`,
					qty,
					buy ? "wide primary" : "wide",
				);
	}
	const o = state.order;
	if (o) {
		html +=
			card(
				"Orden pendiente",
				(o.buy ? "Comprar " : "Vender ") +
					o.remaining +
					" de " +
					products[o.product] +
					" a " +
					money(o.limit) +
					" por unidad o mejor.",
			) + button("cancelar", "Cancelar orden");
	} else {
		const limit = product ? 180 : 65;
		html +=
			card(
				"Orden limitada de 10 unidades",
				"Se ejecuta por partes cada hora al precio indicado o mejor, con transporte incluido. Reserva 10 € de caja.",
			) +
			button("pedir", `Pedir hasta ${money(limit)}/ud.`, limit) +
			button("ofertar", `Ofrecer desde ${money(limit - 25)}/ud.`, limit - 25);
	}
	return html;
}
function bank() {
	const loan = state.loan;
	let html =
		"<small>Tu empresa</small><h1>Caja y préstamos</h1>" +
		row("Efectivo", money(state.firms[0].cash));
	if (loan)
		html +=
			card(
				`Deuda · ${money(loan.total)}`,
				(loan.late ? "En mora" : `${loan.due - state.tick} h para pagar`) +
					" · Garantía en " +
					state.city.districts[state.plots[loan.plot].district].name,
			) + button("pagar", "Devolver 44 €", 0, "wide primary");
	else
		html += "<p>Sin deuda. Selecciona un solar propio para pedir crédito.</p>";
	html += card(
		"Tesorería",
		"Al cierre de cada día se cobra el 3,5 % del saldo que supere los 600 €. La tasa se pausa sin conexión.",
	);
	html += "<h2>Inmuebles</h2>";
	state.plots.forEach((site, i) => {
		if (active(site))
			html +=
				'<button class="wide" data-asset="' +
				i +
				'">' +
				site.site +
				" · " +
				state.city.districts[site.district].street +
				" " +
				(1 + (i % 3)) +
				"</button>";
	});
	html += "<h2>Últimos movimientos</h2>";
	for (const e of entries)
		html += `<div class="line"><span>${e.detail}</span><b class="${e.from ? "pos" : "neg"}">${e.from ? "+" : "−"}${money(e.amount)}</b></div>`;
	return `${html}<p>La partida se guarda automáticamente en este equipo.</p>`;
}
function render(reset = false) {
	const d = state.city.districts[state.plots[selected].district];
	el("place").innerHTML = `<b>${d.name}</b>${d.zone} · ${d.traffic} peatones/h`;
	el("clock").textContent =
		"Día " +
		(1 + Math.floor(state.tick / 24)) +
		" · " +
		String((state.tick + 8) % 24).padStart(2, "0") +
		":00";
	el("cash").textContent = money(state.firms[0].cash);
	el("districts").innerHTML = state.city.districts
		.map(
			(a, i) =>
				`<button data-district="${i}" class="${a === d ? "active" : ""}">${i === 0 ? "Lima" : a.name}</button>`,
		)
		.join("");
	document.querySelectorAll("nav button").forEach((b, i) => {
		b.classList.toggle("active", i === tab);
	});
	const panel = el("panel"),
		scroll = panel.scrollTop;
	panel.innerHTML =
		(state.firms[0].cash < 1000
			? state.tick - state.shift >= 6
				? button("turno", "Hacer un reparto · +5 €", 0, "primary wide")
				: "<p>Otro reparto disponible en " +
					(6 - state.tick + state.shift) +
					" h</p>"
			: "") + [parcel, market, bank][tab]();
	panel.scrollTop = reset ? 0 : scroll;
	view.update(state, selected);
}
async function request(c?: typeof pending) {
	if (busy) {
		if (c) {
			if (pending) notify("Espera a que se guarde la orden anterior");
			else pending = c;
		}
		return;
	}
	busy = true;
	try {
		const res = await fetch(
			"/api",
			c
				? {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify(c),
					}
				: {},
		);
		const data = await res.json();
		if (!res.ok) {
			notify(data.error ?? "Operación rechazada");
			return;
		}
		if (
			state &&
			state.revision === data.game.revision &&
			state.tick === data.game.tick
		)
			return;
		const sold = state ? data.game.sales - state.sales : 0;
		state = data.game;
		entries = data.entries;
		if (!view) {
			view = scene(el("map"), state, (id) => choose(id));
			selected = state.plots.findIndex((p) => p.site === "Carrito");
			view.focus(state.plots[selected].district);
		}
		render();
		if (sold && !c)
			notify("+" + money(sold * state.price) + " · Panes vendidos: " + sold);
		if (c) notify(`Operación guardada · ${money(state.firms[0].cash)}`);
	} catch (err) {
		console.error(err);
		notify("No se pudo actualizar la partida. Reintentando…");
	} finally {
		busy = false;
		if (pending) {
			const next = pending;
			pending = undefined;
			void request(next);
		}
	}
}
document.addEventListener("click", (e) => {
	const b = (e.target as Element).closest("button");
	if (!b || !state) return;
	const d = b.dataset;
	if (b.id === "home")
		return choose(state.plots.findIndex((p) => p.site === "Carrito"));
	if (b.id === "plus" || b.id === "minus")
		return view.zoom(b.id === "plus" ? 1.25 : 0.8);
	if (d.asset) return choose(Number(d.asset));
	if (d.district) return choose(Number(d.district) * 3 + 1);
	if (d.id) return choose(Number(d.id), false);
	if (d.action) {
		void request({
			action: d.action,
			revision: state.revision,
			tick: state.tick,
			plot: tab === 1 ? product : selected,
			value: Number(d.value),
		});
		return;
	}
	if (d.tab) tab = Number(d.tab);
	if (d.product) product = Number(d.product);
	if (d.qty) qty = Number(d.qty);
	render(Boolean(d.tab));
});
void request();
setInterval(() => {
	if (!document.hidden) void request();
}, 2000);
document.addEventListener("visibilitychange", () => {
	if (!document.hidden) void request();
});
