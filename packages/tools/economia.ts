import { create, advance, command, book, type Entry } from "../core/index.ts";
const count = Number(process.argv[3] ?? 6);
if (!Number.isInteger(count) || count < 0 || count > 30)
	throw new Error("Indica entre 0 y 30 NPC");
const days = Number(process.argv[2] ?? 60);
if (!Number.isInteger(days) || days < 2 || days > 3650)
	throw new Error("Indica entre 2 y 3650 días");
for (const seed of [42, 73, 125]) {
	const s = create(seed, count);
	const initial = s.firms[0].cash;
	const prices: number[] = [];
	let first = 0,
		stalled = 0;
	for (let d = 0; d < days; d++) {
		const log: Entry[] = [];
		for (let h = 0; h < 24; h++) {
			const f = s.firms[0];
			if (
				f.stock[1] < 4 &&
				f.cash > 3000 &&
				book(s, 1, true).some((o) => o.qty >= 10)
			)
				command(s, { action: "comprar", plot: 1, value: 10 }, log);
			advance(s, 1, log);
			if (!first && f.cash >= 2 * initial) first = s.tick;
		}
		const sales = log.filter((e) => e.detail.startsWith("Venta"));
		const units = sales.reduce(
			(n, e) => n + Number(e.detail.split("× ")[1]),
			0,
		);
		if (!units) stalled++;
		prices.push(units ? sales.reduce((n, e) => n + e.amount, 0) / units : 0);
	}
	const balances = s.firms.map((f) => f.cash);
	const total = balances.reduce((n, x) => n + x, 0);
	const gini =
		balances.reduce(
			(n, x) => n + balances.reduce((a, y) => a + Math.abs(x - y), 0),
			0,
		) /
		(2 * balances.length * total);
	console.log({
		seed,
		days,
		precioInicial: prices[0] / 100,
		precioFinal: prices[days - 1] / 100,
		inflacionPct: 100 * (prices[days - 1] / prices[0] - 1),
		gini,
		quiebras: s.firms.filter((f) => f.cash < 19 && !f.stock.some(Boolean))
			.length,
		diasSinVentas: stalled,
		horasDuplicar: first || null,
		crecimientoDiario: (balances[0] - initial) / days / 100,
	});
}
