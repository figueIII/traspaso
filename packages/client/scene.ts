import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Game } from "../core/index.ts";
export function scene(
	root: HTMLElement,
	game: Game,
	select: (id: number) => void,
) {
	const { city } = game;
	const world = new T.Scene();
	world.background = new T.Color("#a5d6d5");
	const renderer = new T.WebGLRenderer({ antialias: true });
	renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.autoUpdate = false;
	renderer.shadowMap.type = T.PCFSoftShadowMap;
	root.append(renderer.domElement);
	const camera = new T.OrthographicCamera(-12, 12, 10, -10, 0.1, 180);
	const controls = new OrbitControls(camera, renderer.domElement);
	controls.enablePan = false;
	controls.minZoom = 0.42;
	controls.maxZoom = 2.8;
	controls.minPolarAngle = 0.14;
	controls.maxPolarAngle = 1.04;
	function focus(id: number) {
		const d = city.districts[id];
		controls.target.set(d.x, 0, d.z);
		camera.position.copy(controls.target).add(new T.Vector3(5, 23, 24));
		camera.zoom = 1;
		camera.updateProjectionMatrix();
		controls.update();
	}
	focus(0);
	new ResizeObserver(() => {
		const w = root.clientWidth,
			h = root.clientHeight,
			r = w / h;
		const size = Math.max(9, 10 / r);
		Object.assign(camera, {
			left: -size * r,
			right: size * r,
			top: size,
			bottom: -size,
		});
		camera.updateProjectionMatrix();
		renderer.setSize(w, h);
	}).observe(root);
	const light = new T.DirectionalLight("#fff0c7", 2.2);
	light.position.set(-18, 32, 14);
	light.castShadow = true;
	light.shadow.mapSize.set(1024, 1024);
	Object.assign(light.shadow.camera, {
		left: -34,
		right: 34,
		top: 34,
		bottom: -34,
		far: 90,
	});
	light.shadow.normalBias = 0.035;
	const sky = new T.HemisphereLight("#fffaff", "#ffd2ac", 1.8);
	world.add(light, sky);
	const box = new T.BoxGeometry().toNonIndexed(),
		ball = new T.DodecahedronGeometry(0.55);
	const mint = "#328678",
		cream = "#fff0c9",
		coral = "#e88460",
		dark = "#28505a",
		green = "#62ac72",
		sand = "#f3d9ac";
	let groups = new Map<string, T.BufferGeometry[]>();
	function part(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		color: string,
		round = false,
	) {
		const g = (round ? ball : box).clone().scale(w, h, d).translate(x, y, z);
		const list = groups.get(color) ?? [];
		list.push(g);
		groups.set(color, list);
	}
	function flush() {
		const batch = new T.Group();
		for (const [color, list] of groups) {
			const m = new T.Mesh(
				mergeGeometries(list),
				new T.MeshStandardMaterial({ color, flatShading: true }),
			);
			m.castShadow = m.receiveShadow = true;
			batch.add(m);
			for (const g of list) g.dispose();
		}
		groups = new Map();
		world.add(batch);
		return batch;
	}
	function tree(x: number, z: number) {
		part(x, 1, z, 0.25, 2, 0.25, "#80593d");
		part(x, 2, z, 1.9, 2.4, 1.9, green, true);
		part(x + 0.3, 2.7, z, 1.4, 1.45, 1.4, "#91ce78", true);
	}
	part(0, -0.55, 0, 45, 1, 35, "#b1d895");
	part(0, -1, 0, 150, 0.7, 150, "#67b7c0");
	for (const d of city.districts) {
		part(d.x, 0, d.z, 18, 0.1, 6, "#eedcc1");
		part(d.x, 0.01, d.z + 4.8, 20, 0.14, 3.8, "#819294");
		part(d.x, 0, d.z + 7.3, 18, 0.1, 1.2, sand);
		for (let j = -9; j <= 9; j += 2)
			part(d.x + j, 0.09, d.z + 4.8, 1, 0.02, 0.1, cream);
		for (let j = 0; j < 7; j++)
			part(d.x + 6, 0.1, d.z + 3.3 + j * 0.48, 1.7, 0.02, 0.22, cream);
		for (const x of [-8, 8]) tree(d.x + x, d.z);
		for (const x of [-8, -4, 4, 8]) tree(d.x + x, d.z + 8.8);
	}
	part(0, 0.01, 0, 3.8, 0.14, 35, "#819294");
	for (let j = -16; j <= 16; j += 2) part(0, 0.1, j, 0.1, 0.02, 1, cream);
	for (const b of city.buildings) {
		const { x, z, height: h } = b;
		part(
			x,
			h / 2,
			z,
			2.9,
			h,
			2.8,
			[cream, coral, "#efbc71", "#acd5bc"][b.color],
		);
		part(x, h, z, 3, 0.2, 3, mint);
		part(x + 0.6, h + 0.3, z, 0.7, 0.5, 0.75, cream);
		for (let r = 1; r < h - 0.2; r += 1.3)
			for (const dx of [-0.7, 0.7]) {
				part(x + dx, r, z + 1.41, 0.7, 0.75, 0.08, dark);
				part(x + dx, r - 0.39, z + 1.47, 0.85, 0.11, 0.21, cream);
			}
		for (let j = -3; j <= 3; j++)
			part(x + j * 0.39, 1.8, z + 1.68, 0.39, 0.2, 0.79, j % 2 ? mint : cream);
	}
	for (let i = 0; i < 10; i++) {
		part(11 + i * 0.84, 0.03, 3, 0.67, 0.2, 3.7, i % 2 ? "#eabb50" : "#a6bd56");
		tree(-17 + i * 3.4, -16);
	}
	for (const poi of city.poi) {
		if (poi.kind === "Parque") {
			part(poi.x, 0.12, poi.z, 3.8, 0.08, 6, "#a7d56d");
			for (const dz of [-2, 0, 2]) tree(poi.x, poi.z + dz);
		} else if (poi.kind === "Canal")
			part(poi.x, 0.04, poi.z, 2.7, 0.1, 35, "#58babc");
	}
	for (const r of city.resources)
		for (let k = 0; k < 4; k++)
			part(r.x + k * 0.5, 0.4, r.z - 0.6, 1, 1.1, 1, "#737d80", true);
	flush();
	const pads = game.plots.map((p) => {
		const tile = new T.Mesh(
			new T.BoxGeometry(4.5, 0.1, 3.9),
			new T.MeshStandardMaterial(),
		);
		tile.position.set(p.x, 0.12, p.z);
		tile.receiveShadow = true;
		world.add(tile);
		return tile;
	});
	const people = Array.from({ length: 24 }, (_, j) => {
		part(0, 0.42, 0, 0.43, 0.72, 0.43, [mint, coral, dark][j % 3], true);
		part(0, 0.92, 0, 0.42, 0.46, 0.42, j % 2 ? "#9c6245" : sand, true);
		part(0, 1.09, 0, 0.47, 0.16, 0.47, cream, true);
		const walker = flush();
		walker.children.forEach((m) => {
			m.castShadow = false;
		});
		return walker;
	});
	let built: T.Group | undefined,
		last = "";
	function update(s: Game, id: number) {
		const night = s.tick % 24 >= 14 && s.tick % 24 < 21;
		light.intensity = night ? 0.48 : 2.2;
		sky.intensity = night ? 0.85 : 1.8;
		sky.color.set(night ? "#989fff" : "#fffaff");
		s.plots.forEach((p, k) => {
			pads[k].material.color.set(
				k === id
					? "#fcbd51"
					: p.letOut
						? "#c3b4be"
						: p.owned
							? "#52bc9a"
							: "#c6ebaf",
			);
		});
		const key = JSON.stringify(s.plots);
		if (last === key) return;
		last = key;
		if (built) {
			world.remove(built);
			built.traverse((m) => {
				if (m instanceof T.Mesh) {
					m.geometry.dispose();
					m.material.dispose();
				}
			});
		}
		for (const p of s.plots) {
			const { x, z, site, level } = p;
			if (p.letOut) {
				for (let j = -1; j < 2; j++)
					part(x + j, 0.65, z, 0.9, 1, 0.9, "#b99064");
				continue;
			}
			if (site === "Solar") {
				for (const dx of [-1.96, 1.96])
					for (const dz of [-1.65, 1.65])
						part(x + dx, 0.29, z + dz, 0.15, 0.25, 0.15, cream);
				continue;
			}
			if (site === "Huerto") {
				for (let j = -2; j <= 2; j++) {
					part(x + j * 0.76, 0.24, z, 0.66, 0.16, 3, "#a27149");
					for (let k = -2; k <= 2; k++)
						part(
							x + j * 0.76,
							0.55,
							z + k * 0.56,
							0.49,
							0.5 + level * 0.24,
							0.4,
							"#ffce55",
							true,
						);
				}
				continue;
			}
			const cart = site === "Carrito",
				w = cart ? 2.45 : 3.6,
				h = cart ? 1.1 : 1.85 + level * 0.57;
			part(
				x,
				h / 2 + 0.24,
				z,
				w,
				h,
				cart ? 1.2 : 2.55,
				site === "Obrador" ? sand : coral,
			);
			if (cart) {
				for (const dx of [-0.89, 0.89]) {
					part(x + dx, 0.5, z + 0.63, 0.59, 0.65, 0.22, dark, true);
					part(x + dx, 1.8, z, 0.08, 1.4, 0.08, dark);
				}
				for (let j = -2; j <= 2; j++)
					part(x + j * 0.39, 1.46, z + 0.21, 0.38, 0.31, 0.52, "#ffbf57", true);
			} else {
				part(x, 1.19, z + 1.3, 2.85, 1.64, 0.08, dark);
				part(x, h + 0.3, z, w + 0.14, 0.22, 2.8, mint);
				if (site === "Obrador")
					part(x + 1, h + 0.9, z - 0.6, 0.6, 1.9, 0.6, coral);
			}
			for (let j = -4; j <= 4; j++)
				part(
					x + (j * w) / 9,
					cart ? 2.45 : 2.16,
					z + (cart ? 0 : 1.47),
					w / 9,
					0.23,
					cart ? 1.88 : 1,
					j % 2 ? mint : cream,
				);
		}
		built = flush();
		renderer.shadowMap.needsUpdate = true;
	}
	const ray = new T.Raycaster(),
		down = new T.Vector2();
	renderer.domElement.onpointerdown = (e) => down.set(e.clientX, e.clientY);
	renderer.domElement.onclick = (e) => {
		if (down.distanceTo(new T.Vector2(e.clientX, e.clientY)) > 6) return;
		ray.setFromCamera(
			new T.Vector2(
				(e.offsetX / root.clientWidth) * 2 - 1,
				1 - (e.offsetY / root.clientHeight) * 2,
			),
			camera,
		);
		const hit = ray.intersectObjects(pads)[0];
		if (hit) select(pads.indexOf(hit.object as (typeof pads)[number]));
	};
	let prev = -100;
	renderer.setAnimationLoop((ms) => {
		if (ms - prev < 32) return;
		prev = ms;
		people.forEach((p, j) => {
			const d = city.districts[j % 4];
			p.position.set(
				d.x + (((ms * 0.001 + j * 3.71) % 16) - 8) * (j % 3 ? 1 : -1),
				0.14 + 0.06 * Math.sin(ms * 0.01 + j),
				d.z + (j % 3 ? 2.41 : 7.3),
			);
		});
		renderer.render(world, camera);
	});
	return {
		focus,
		update,
		zoom: (n: number) => {
			camera.zoom = T.MathUtils.clamp(camera.zoom * n, 0.42, 2.8);
			camera.updateProjectionMatrix();
		},
	};
}
