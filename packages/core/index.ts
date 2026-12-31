import {
	ProceduralCity,
	random,
	type City,
	type WorldProvider,
} from "../world/index.ts";
export const stepMs = 10000;
export const products = ["Trigo", "Pan"];
export const costs = { Huerto: 2400, Obrador: 3600, Tienda: 4200 };
export type Site = keyof typeof costs | "Carrito" | "Solar";
export type Plot = City["plots"][number] & {
	site: Site;
	level: number;
	owned: boolean;
	until: number;
	letOut: boolean;
};
type Firm = {
	name: string;
	cash: number;
	stock: number[];
	district: number;
	role: number;
};
type Loan = { plot: number; due: number; total: number; late: boolean };
export type Entry = {
	tick: number;
	from: number;
	to: number;
	amount: number;
	detail: string;
};
export type Game = {
	seed: number;
	city: City;
	plots: Plot[];
	firms: Firm[];
	tick: number;
	price: number;
	sales: number;
	loan: Loan | null;
	activity: number;
	foreclose: boolean;
	revision: number;
	shift: number;
	order: {
		product: number;
		buy: boolean;
		remaining: number;
		limit: number;
	} | null;
};
export type Command = { action: string; plot?: number; value?: number };
export function create(
	seed = 42,
	count = 6,
	activity = 100,
	provider: WorldProvider = new ProceduralCity(seed),
): Game {
	const city = provider.load();
	const plots = city.plots.map(
		(p, i): Plot => ({
			...p,
			site: i === 1 ? "Carrito" : "Solar",
			level: 1,
			owned: false,
			until: i === 1 ? -1 : 0,
			letOut: false,
		}),
	);
	const firms: Firm[] = [
		{ name: "Tu empresa", cash: 12000, stock: [0, 18], role: -1, district: 0 },
	];
	for (let i = 0; i < count; i++) {
		const role = i % 3;
		firms.push({
			name:
				["La Espiga", "Miga", "El Portal"][role] +
				" " +
				(1 + Math.floor(i / 3)),
			role,
			district: role === 0 ? 3 : role === 1 ? 2 : Math.floor(i / 3) % 2,
			cash: 30000,
			stock: role === 0 ? [24, 0] : role === 1 ? [8, 20] : [0, 8],
		});
	}
	return {
		seed,
		city,
		plots,
		firms,
		tick: 0,
		price: 350,
		sales: 0,
		loan: null,
		activity,
		foreclose: false,
		revision: 0,
		shift: -6,
		order: null,
	};
}
export function capacity(s: Game) {
	return (
		48 +
		s.plots.reduce(
			(n, p) =>
				n +
				(p.site !== "Solar" && p.site !== "Carrito" && !p.letOut
					? 20 * p.level
					: 0),
			0,
		)
	);
}
function check(ok: unknown, message = "Operación no disponible"): asserts ok {
	if (!ok) throw new Error(message);
}
// -1 agrupa bancos, consumidores y proveedores externos.
function pay(
	s: Game,
	log: Entry[],
	from: number,
	to: number,
	amount: number,
	detail: string,
) {
	check(Number.isSafeInteger(amount) && amount > 0);
	if (from >= 0) {
		check(s.firms[from].cash >= amount, "Saldo insuficiente");
		s.firms[from].cash -= amount;
	}
	if (to >= 0) s.firms[to].cash += amount;
	log.push({ tick: s.tick, from, to, amount, detail });
}
export function freight(s: Game, a: number, b: number) {
	const [x, y] = [s.city.districts[a], s.city.districts[b]];
	return 2 + Math.round(Math.hypot(x.x - y.x, x.z - y.z));
}
export function book(s: Game, product: number, buy: boolean, district = 0) {
	if (!s.activity) return [];
	return s.firms
		.flatMap((f, id) => {
			if (!id || f.role !== (buy ? product : product + 1)) return [];
			const qty = buy ? f.stock[product] : Math.max(0, 20 - f.stock[product]);
			const scarcity = buy ? 24 - f.stock[product] : qty - 10;
			const price = Math.round(
				(product ? 165 : 65) * (1 + scarcity * 0.012 + (id % 4) * 0.015),
			);
			const fee = freight(s, f.district, district);
			const available = buy ? qty : Math.min(qty, Math.floor(f.cash / price));
			return available
				? [{ id, qty: available, price, fee, net: price + (buy ? fee : -fee) }]
				: [];
		})
		.sort((a, b) => (buy ? a.net - b.net : b.net - a.net));
}
function trade(
	s: Game,
	log: Entry[],
	product: number,
	buy: boolean,
	n: number,
	actor = 0,
) {
	const f = s.firms[actor];
	check(Number.isSafeInteger(n) && n > 0 && n <= 48);
	check(
		buy
			? f.stock[0] + f.stock[1] + n <= (actor ? 60 : capacity(s))
			: f.stock[product] >= n,
		"Revisa el espacio o las existencias",
	);
	for (const o of book(s, product, buy, f.district)) {
		const q = Math.min(n, o.qty);
		const [seller, buyer] = buy ? [o.id, actor] : [actor, o.id];
		pay(s, log, buyer, seller, q * o.price, `${products[product]} × ${q}`);
		pay(s, log, actor, -1, q * o.fee, "Transporte");
		s.firms[seller].stock[product] -= q;
		s.firms[buyer].stock[product] += q;
		n -= q;
		if (!n) return;
	}
	throw new Error("Volumen de mercado insuficiente");
}
export function active(p: Plot) {
	return p.owned || p.until !== 0;
}
export function command(s: Game, c: Command, log: Entry[]) {
	const { action, plot = -1, value = 0 } = c;
	check(Number.isInteger(plot) && Number.isSafeInteger(value));
	if (action === "turno") {
		check(s.firms[0].cash < 1000 && s.tick - s.shift >= 6);
		s.shift = s.tick;
		pay(s, log, -1, 0, 500, "Reparto de emergencia");
		return;
	}
	if (action === "cancelar") {
		s.order = null;
		return;
	}
	if (action === "ofertar" || action === "pedir") {
		check(
			!s.order && (plot === 0 || plot === 1) && value >= 20 && value <= 500,
		);
		s.order = {
			product: plot,
			buy: action === "pedir",
			remaining: 10,
			limit: value,
		};
		return;
	}
	if (action === "precio") {
		check(value >= 100 && value <= 800);
		s.price = value;
		return;
	}
	if (action === "comprar" || action === "vender") {
		check(plot === 0 || plot === 1);
		trade(s, log, plot, action === "comprar", value);
		return;
	}
	const p = s.plots[plot];
	check(p && (!p.letOut || action === "pagar"));
	const spend = (n: number, detail: string) => pay(s, log, 0, -1, n, detail);
	switch (action) {
		case "mover": {
			check(!active(p));
			const old = s.plots.find((a) => a.site === "Carrito");
			check(old);
			old.site = "Solar";
			old.until = 0;
			p.site = "Carrito";
			p.until = -1;
			break;
		}
		case "adquirir":
			check(!p.owned && p.until >= 0);
			spend(p.value, "Compra de suelo");
			p.owned = true;
			p.until = 0;
			break;
		case "alquilar":
			check(!active(p));
			spend(900, "Alquiler · 3 días");
			p.until = s.tick + 72;
			break;
		case "ceder": {
			check(active(p) && p.site === "Solar");
			const tenant = s.firms.findIndex(
				(f, i) => i > 0 && f.cash >= 1200 && s.activity > 0,
			);
			check(tenant > 0, "Falta un inquilino");
			const term = p.owned ? 72 : p.until - s.tick;
			pay(
				s,
				log,
				tenant,
				0,
				Math.ceil((term * 1200) / 72),
				p.owned ? "Renta" : "Subarriendo",
			);
			p.letOut = true;
			p.until = s.tick + term;
			break;
		}
		case "mejorar":
			check(p.site !== "Carrito" && p.site !== "Solar" && p.level < 3);
			spend(p.level * 2200, "Ampliación");
			p.level++;
			break;
		case "credito":
			check(p.owned && !s.loan);
			pay(s, log, -1, 0, 4000, "Crédito");
			s.loan = { plot, due: s.tick + 120, total: 4400, late: false };
			break;
		case "pagar":
			check(s.loan);
			spend(s.loan.total, "Devolución e intereses");
			s.loan = null;
			break;
		default:
			check(Object.hasOwn(costs, action) && active(p) && p.site === "Solar");
			spend(costs[action as keyof typeof costs], action);
			p.site = action as Site;
	}
}
function produce(
	s: Game,
	log: Entry[],
	id: number,
	product: number,
	limit: number,
) {
	const f = s.firms[id],
		cost = product ? 29 : 19;
	const n = Math.min(
		limit,
		Math.floor(f.cash / cost),
		product ? f.stock[0] : (id ? 48 : capacity(s)) - f.stock[0] - f.stock[1],
	);
	if (n <= 0) return;
	pay(s, log, id, -1, n * cost, product ? "Horneado" : "Cultivo");
	if (product) f.stock[0] -= n;
	f.stock[product] += n;
}
function restock(s: Game, log: Entry[], id: number, product: number) {
	const f = s.firms[id];
	const offer = book(s, product, true, f.district)[0];
	if (!offer) return;
	const n = Math.min(
		offer.qty,
		12 - f.stock[product],
		Math.floor(f.cash / offer.net),
	);
	if (n > 0) trade(s, log, product, true, n, id);
}
function match(s: Game, log: Entry[]) {
	const order = s.order;
	if (!order) return;
	const { product, buy, remaining, limit } = order;
	const offer = book(s, product, buy)[0];
	if (!offer || (buy ? offer.net > limit : offer.net < limit)) return;
	const f = s.firms[0];
	const possible = buy
		? Math.min(
				capacity(s) - f.stock[0] - f.stock[1],
				Math.floor((f.cash - 1000) / offer.net),
			)
		: f.stock[product];
	const n = Math.min(remaining, offer.qty, possible);
	if (n > 0) {
		trade(s, log, product, buy, n);
		order.remaining -= n;
		if (!order.remaining) s.order = null;
	}
}
export function advance(s: Game, steps: number, log: Entry[], offline = false) {
	check(Number.isSafeInteger(steps) && steps >= 0);
	for (let t = 0; t < steps; t++) {
		s.tick++;
		const rng = random(s.seed + Math.imul(2654435761, s.tick));
		const user = s.firms[0];
		const sellers: {
			id: number;
			d: number;
			quality: number;
			price: number;
			limit: number;
		}[] = [];
		for (let id = 1; id < s.firms.length; id++) {
			const f = s.firms[id];
			if (rng() * 100 >= s.activity) continue;
			if (f.role === 0) produce(s, log, id, 0, 4);
			if (f.role === 1) {
				restock(s, log, id, 0);
				if (f.stock[1] < 32) produce(s, log, id, 1, 4);
			}
			if (f.role === 2) {
				restock(s, log, id, 1);
				sellers.push({
					id,
					d: f.district,
					quality: 1,
					price: 350 + (8 - f.stock[1]) * 6,
					limit: 4,
				});
			}
		}
		if (!offline) match(s, log);
		for (const p of s.plots) {
			if (offline && p.until > 0) p.until++;
			if (p.until > 0 && p.until <= s.tick) {
				p.until = 0;
				p.letOut = false;
				if (!p.owned) {
					p.site = "Solar";
					p.level = 1;
				}
			}
			if (p.letOut) continue;
			if (p.site === "Huerto" || p.site === "Obrador") {
				if (!offline && user.cash >= 1000)
					produce(
						s,
						log,
						0,
						p.site === "Huerto" ? 0 : 1,
						p.level * (p.district === (p.site === "Huerto" ? 3 : 2) ? 4 : 2),
					);
			} else if (p.site !== "Solar")
				sellers.push({
					id: 0,
					d: p.district,
					quality: p.site === "Carrito" ? 1 : 1 + 0.2 * p.level,
					price: s.price,
					limit: p.site === "Carrito" ? 2 : 4 * p.level,
				});
		}
		for (const a of sellers) {
			const d = s.city.districts[a.d],
				f = s.firms[a.id];
			const competition = sellers.filter((b) => b.d === a.d).length;
			const need =
				1 + 0.35 * Math.cos(((((s.tick + 8) % 24) - 12) * Math.PI) / 12);
			const demand =
				((d.traffic / 100) *
					(d.population / 1300) *
					(d.wealth / 100) *
					need *
					a.quality *
					Math.max(0, 2 - a.price / 300) *
					4) /
				competition;
			const n = Math.min(f.stock[1], a.limit, Math.floor(demand + rng()));
			if (n) {
				pay(s, log, -1, a.id, a.price * n, `Venta de pan × ${n}`);
				f.stock[1] -= n;
				if (!a.id) s.sales += n;
			}
		}
		const debt = s.loan;
		if (debt) {
			if (offline) debt.due++;
			if (!offline && s.tick >= debt.due) {
				if (user.cash >= debt.total) {
					pay(s, log, 0, -1, debt.total, "Vencimiento");
					s.loan = null;
				} else if (s.foreclose && s.tick >= debt.due + 24) {
					const p = s.plots[debt.plot];
					p.owned = false;
					p.until = 0;
					p.letOut = false;
					p.site = "Solar";
					p.level = 1;
					s.loan = null;
				} else debt.late = true;
			}
		}
		// Los excedentes de los NPC salen del circuito como dividendos.
		if (s.tick % 24 === 0)
			s.firms.forEach((f, id) => {
				if (!id && f.cash > 60000 && !offline)
					pay(
						s,
						log,
						0,
						-1,
						Math.ceil((f.cash - 60000) * 0.035),
						"Tasa de grandes saldos",
					);
				if (id && f.cash > 36000)
					pay(s, log, id, -1, f.cash - 36000, "Dividendos");
			});
	}
}
