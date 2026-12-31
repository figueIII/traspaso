import test from "node:test";
import assert from "node:assert/strict";
import {
	advance,
	command,
	create,
	book,
	capacity,
	freight,
	stepMs,
} from "../packages/core/index.ts";
import { LocalStore } from "../packages/server/store.ts";
import { app } from "../packages/server/api.ts";

test("misma semilla, lotes y movimientos idénticos", () => {
	const a = create(23),
		b = create(23),
		x = [],
		y = [];
	assert.notDeepEqual(a.city, create(24).city);
	advance(a, 720, x);
	for (let i = 0; i < 720; i++) advance(b, 1, y);
	assert.deepEqual(a, b);
	assert.deepEqual(x, y);
	for (const [id, f] of a.firms.entries()) {
		assert.equal(
			f.cash,
			x.reduce(
				(n, e) =>
					n + (e.to === id ? e.amount : 0) - (e.from === id ? e.amount : 0),
				id ? 30000 : 12000,
			),
		);
		assert.ok(f.cash >= 0 && f.stock.every((n) => n >= 0));
	}
});
test("granja y obrador abastecen la tienda sin proveedores externos", () => {
	const s = create(42, 0),
		log = [];
	s.firms[0].cash = 16000;
	s.firms[0].stock = [0, 0];
	for (const [plot, action] of [
		[10, "Huerto"],
		[7, "Obrador"],
		[4, "Tienda"],
	]) {
		command(s, { action: "alquilar", plot }, log);
		command(s, { action, plot }, log);
	}
	advance(s, 8, log);
	assert.ok(s.sales > 0);
	assert.ok(
		log.some((e) => e.detail === "Cultivo") &&
			log.some((e) => e.detail === "Horneado"),
	);
	assert.equal(book(s, 1, true).length, 0);
	assert.equal(capacity(s), 108);
	advance(s, 64, log);
	assert.equal(capacity(s), 48);
});
test("ofertas limitadas, transporte, capacidad y orden cancelada", () => {
	const s = create(),
		log = [];
	assert.ok(freight(s, 0, 3) > freight(s, 0, 0));
	assert.throws(() =>
		command(s, { action: "comprar", plot: 1, value: 31 }, log),
	);
	command(s, { action: "pedir", plot: 1, value: 20 }, log);
	advance(s, 1, log);
	assert.equal(s.order.remaining, 10);
	command(s, { action: "cancelar" }, log);
	command(s, { action: "pedir", plot: 1, value: 450 }, log);
	advance(s, 1, log);
	assert.equal(s.order, null);
	assert.ok(log.some((e) => e.from === 0 && e.detail === "Transporte"));
});
test("subarriendo, recuperación y caducidad", () => {
	const s = create(),
		log = [];
	command(s, { action: "alquilar", plot: 0 }, log);
	command(s, { action: "ceder", plot: 0 }, log);
	assert.throws(() => command(s, { action: "ceder", plot: 0 }, log));
	advance(s, 72, log);
	assert.equal(s.plots[0].letOut, false);
	s.firms[0].cash = 0;
	command(s, { action: "turno" }, log);
	assert.throws(() => command(s, { action: "turno" }, log));
	assert.equal(s.firms[0].cash, 500);
});
function credit() {
	const s = create();
	for (const action of ["adquirir", "credito"])
		command(s, { action, plot: 10 }, []);
	return s;
}
test("interés y plazo, protección al desconectar", () => {
	const s = credit(),
		log = [];
	command(s, { action: "alquilar", plot: 3 }, log);
	advance(s, 300, log, true);
	assert.equal(s.loan.due - s.tick, 120);
	assert.equal(s.plots[3].until - s.tick, 72);
	assert.ok(log.every((e) => e.from !== 0 || e.detail.startsWith("Alquiler")));
	advance(s, 120, log);
	assert.equal(s.loan, null);
	assert.ok(log.some((e) => e.amount === 4400 && e.detail === "Vencimiento"));
});
test("impago sin embargo por defecto y ejecución opcional tras gracia", () => {
	const s = credit();
	s.firms[0].cash = 0;
	s.firms[0].stock = [0, 0];
	advance(s, 144, []);
	assert.equal(s.loan.late, true);
	assert.ok(s.plots[10].owned);
	s.foreclose = true;
	advance(s, 1, []);
	assert.equal(s.loan, null);
	assert.equal(s.plots[10].owned, false);
});
test("precios y competencia condicionan el consumo", () => {
	const a = create(),
		b = create(),
		c = create(42, 0);
	for (const s of [a, b, c]) s.firms[0].stock[1] = 48;
	command(b, { action: "precio", value: 700 }, []);
	for (const s of [a, b, c]) advance(s, 24, []);
	assert.equal(b.sales, 0);
	assert.ok(a.sales > 0 && a.sales < c.sales);
});
test("API autoritativa, rechazo atómico, persistencia, límites y libro de solo anexado", async (t) => {
	let now = 100000;
	const store = new LocalStore(":memory:");
	const server = app(store, create(), () => now);
	await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
	t.after(() => {
		server.close();
		store.db.close();
	});
	const url = "http://127.0.0.1:" + server.address().port + "/api";
	const post = (c) =>
		fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ revision: 0, tick: 0, ...c }),
		});
	const initial = store.load();
	assert.equal(
		(await post({ action: "precio", cash: 1e6, value: 200 })).status,
		400,
	);
	assert.equal(
		(await post({ action: "comprar", plot: 0, value: 49 })).status,
		400,
	);
	assert.equal(
		(await post({ action: "vender", plot: 1, value: -2 })).status,
		400,
	);
	assert.deepEqual(store.load(), initial);
	const order = { action: "comprar", plot: 1, value: 5 };
	assert.equal((await post(order)).status, 200);
	assert.equal((await post(order)).status, 409);
	assert.equal(store.load().game.firms[0].stock[1], 23);
	assert.throws(() => store.db.exec("DELETE FROM ledger"));
	assert.throws(() => store.db.exec("UPDATE ledger SET amount=1"));
	now += stepMs * 60;
	const res = await (await fetch(url)).json();
	assert.equal(res.game.tick, 60);
	assert.deepEqual(res.game, store.load().game);
	for (let n = 0; n < 8; n++) await post({ revision: 1, action: "inventada" });
	assert.equal((await fetch(url)).status, 429);
});
