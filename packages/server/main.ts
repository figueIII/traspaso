import { app } from "./api.ts";
import { LocalStore } from "./store.ts";
import { create } from "../core/index.ts";
function setting(name: string, defaultValue: number, max: number) {
	const n = Number(process.env[name] ?? defaultValue);
	if (!Number.isInteger(n) || n < 0 || n > max) throw new Error(name);
	return n;
}
const port = setting("PORT", 3000, 65535);
const state = create(
	setting("SEED", 42, 2147483647),
	setting("NPC", 6, 30),
	setting("ACTIVITY", 100, 100),
);
app(new LocalStore(process.env.SAVE ?? "traspaso.sqlite"), state).listen(
	port,
	"127.0.0.1",
	() => console.log(`Traspaso en http://127.0.0.1:${port}`),
);
