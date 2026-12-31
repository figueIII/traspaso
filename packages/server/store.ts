import { DatabaseSync } from "node:sqlite";
import type { Entry, Game } from "../core/index.ts";
export interface Store {
	load(): { game: Game; time: number } | null;
	save(game: Game, time: number, entries: Entry[]): void;
	history(): Entry[];
}
export class LocalStore implements Store {
	db: DatabaseSync;
	constructor(path: string) {
		this.db = new DatabaseSync(path);
		this.db.exec(`CREATE TABLE IF NOT EXISTS slot(id INTEGER PRIMARY KEY,data TEXT,time INTEGER);
 CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, tick INTEGER, sender INTEGER, recipient INTEGER, amount INTEGER CHECK(amount>0), detail TEXT);
 CREATE TRIGGER IF NOT EXISTS immutable BEFORE UPDATE ON ledger BEGIN SELECT RAISE(ABORT,'Solo anexar'); END;
 CREATE TRIGGER IF NOT EXISTS permanent BEFORE DELETE ON ledger BEGIN SELECT RAISE(ABORT,'Solo anexar'); END;`);
	}
	load() {
		const row = this.db.prepare("SELECT data,time FROM slot WHERE id=1").get();
		return row
			? { game: JSON.parse(String(row.data)) as Game, time: Number(row.time) }
			: null;
	}
	save(game: Game, time: number, entries: Entry[]) {
		this.db.exec("BEGIN IMMEDIATE");
		try {
			this.db
				.prepare("INSERT OR REPLACE INTO slot VALUES(1,?,?)")
				.run(JSON.stringify(game), time);
			const add = this.db.prepare(
				"INSERT INTO ledger(tick,sender,recipient,amount,detail) VALUES(?,?,?,?,?)",
			);
			for (const e of entries)
				add.run(e.tick, e.from, e.to, e.amount, e.detail);
			this.db.exec("COMMIT");
		} catch (e) {
			this.db.exec("ROLLBACK");
			throw e;
		}
	}
	history() {
		return this.db
			.prepare(
				'SELECT tick,sender AS "from",recipient AS "to",amount,detail FROM ledger WHERE sender=0 OR recipient=0 ORDER BY id DESC LIMIT 10',
			)
			.all() as unknown as Entry[];
	}
}
