import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import {
	advance,
	command,
	stepMs,
	type Game,
	type Entry,
} from "../core/index.ts";
import type { Store } from "./store.ts";
export function app(store: Store, initial: Game, clock = Date.now) {
	const saved = store.load();
	let game = saved?.game ?? initial,
		time = saved?.time ?? clock();
	if (!saved) store.save(game, time, []);
	let seen = 0,
		start = 0,
		hits = 0,
		bad = 0;
	const files = new Map([
		["/", "packages/client/index.html"],
		["/app.js", "dist/app.js"],
		["/style.css", "packages/client/style.css"],
	]);
	return createServer(async (req, res) => {
		res.setHeader("Cache-Control", "no-store");
		res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
		res.setHeader("X-Frame-Options", "DENY");
		function send(status: number, data: unknown) {
			res.writeHead(status, { "Content-Type": "application/json" });
			res.end(JSON.stringify(data));
		}
		const path = req.url ?? "";
		const file = files.get(path);
		if (file && req.method === "GET") {
			res.setHeader(
				"Content-Type",
				path === "/"
					? "text/html; charset=utf-8"
					: path.endsWith(".js")
						? "text/javascript"
						: "text/css",
			);
			res.end(readFileSync(file));
			return;
		}
		if (path !== "/api" || !["GET", "POST"].includes(req.method ?? ""))
			return send(404, {});
		if (
			!/^127\.0\.0\.1(:\d+)?$|^localhost(:\d+)?$/.test(
				req.headers.host ?? "",
			) ||
			(req.headers.origin &&
				req.headers.origin !== `http://${req.headers.host}`)
		)
			return send(403, {});
		const now = clock();
		if (now - start >= 10000) {
			start = now;
			hits = 0;
			bad = 0;
		}
		if (++hits > 40 || bad >= 8) {
			if (hits === 41 || bad === 8) console.warn("Patrón anómalo de órdenes");
			bad++;
			return send(429, { error: "Espera unos segundos" });
		}
		let body = "";
		if (req.method === "POST") {
			if (req.headers["content-type"] !== "application/json")
				return send(415, {});
			try {
				for await (const chunk of req) {
					body += chunk;
					if (body.length > 512) return send(413, {});
				}
			} catch {
				return;
			}
		}
		const at = clock();
		const elapsed = Math.floor((at - time) / stepMs);
		if (elapsed > 0) {
			const steps = Math.min(elapsed, 720),
				log: Entry[] = [];
			const next = structuredClone(game);
			advance(next, steps, log, at - seen > 30000);
			const cursor = time + elapsed * stepMs;
			store.save(next, cursor, log);
			time = cursor;
			game = next;
		}
		seen = at;
		if (req.method === "POST") {
			const next = structuredClone(game),
				log: Entry[] = [];
			try {
				const c = JSON.parse(body);
				if (
					c.revision !== game.revision ||
					(["comprar", "vender"].includes(c.action) && c.tick !== game.tick)
				)
					return send(409, { error: "Orden repetida o desactualizada" });
				if (
					typeof c.action !== "string" ||
					Object.keys(c).some(
						(k) => !["action", "plot", "value", "revision", "tick"].includes(k),
					)
				)
					throw new Error("Orden inválida");
				command(next, c, log);
			} catch (e) {
				bad++;
				return send(400, {
					error:
						e instanceof SyntaxError ? "Orden inválida" : (e as Error).message,
				});
			}
			next.revision++;
			store.save(next, time, log);
			game = next;
		}
		send(200, { game, entries: store.history() });
	});
}
