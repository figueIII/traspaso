export type Point = { x: number; z: number };
export type City = {
	districts: (Point & {
		name: string;
		zone: string;
		wealth: number;
		population: number;
		traffic: number;
		street: string;
	})[];
	plots: (Point & { district: number; value: number })[];
	buildings: (Point & { height: number; color: number })[];
	poi: (Point & { kind: string })[];
	resources: (Point & { kind: string; units: number })[];
};
export interface WorldProvider {
	load(): City;
}
export interface RealCity extends WorldProvider {
	source: "OpenStreetMap";
}
export function random(seed: number) {
	let n = seed >>> 0;
	return () => {
		n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
		return n / 4294967296;
	};
}
export class ProceduralCity implements WorldProvider {
	seed: number;
	constructor(seed: number) {
		this.seed = seed;
	}
	load(): City {
		const rng = random(this.seed);
		const districts = [
			"Paseo de la Lima",
			"Las Acacias",
			"El Astillero",
			"Vega Sur",
		].map((name, i) => ({
			name,
			x: i % 2 ? 10 : -10,
			z: i < 2 ? -8 : 8,
			zone: ["Comercial", "Residencial", "Industrial", "Agrícola"][i],
			street: ["Lima", "Azahar", "Dársena", "Espiga"][i],
			wealth: [125, 155, 90, 75][i],
			population: Math.floor(600 + rng() * 1300),
			traffic: Math.floor([95, 70, 50, 35][i] + rng() * 15),
		}));
		const plots = districts.flatMap((d, district) =>
			[-5, 0, 5].map((dx) => ({
				x: d.x + dx,
				z: d.z,
				district,
				value: Math.round((d.wealth + 10 * rng()) * 0.7) * 100,
			})),
		);
		const buildings = districts.flatMap((d, i) =>
			Array.from({ length: i === 3 ? 1 : 5 }, (_, k) => ({
				x: d.x - 6 + k * 3,
				z: d.z - 4,
				height: 2 + rng() * (i === 1 ? 6 : 3),
				color: Math.floor(rng() * 4),
			})),
		);
		return {
			districts,
			plots,
			buildings,
			poi: [
				{ x: 0, z: -8, kind: "Parque" },
				{ x: -21, z: 0, kind: "Canal" },
			],
			resources: [
				{ x: -18, z: 12, kind: "Hierro", units: 500 + Math.floor(rng() * 500) },
			],
		};
	}
}
