import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const id = document.body.dataset.variante || "A";
const i = "ABC".indexOf(id);
const es = {
	names: ["Paseo de la Lima", "Plaza de Canela", "Distrito Índigo"],
	ideas: [
		"Un mercado entre copas redondas y toldos de menta.",
		"La luz rasante convierte cada fachada en terracota.",
		"Los escaparates eléctricos dibujan la calle al anochecer.",
	],
	select: "Toca una parcela de color",
	lot: "Parcela",
	move: "Mover carrito",
	night: "☾ Noche",
	day: "☀ Día",
	street: "TRASPASO  /  CALLE",
	hint: "Arrastra para girar · Pellizca para acercar",
};
const palette = [
	[
		"#103f40",
		"#baf49b",
		"#a9d696",
		"#50a577",
		"#ffe7b0",
		"#ed9472",
		"#398886",
		"#788887",
		"#ffe8b1",
	],
	[
		"#552c35",
		"#ffce7e",
		"#dfb47b",
		"#898344",
		"#f7c581",
		"#cd6847",
		"#923e36",
		"#aa7665",
		"#ffab62",
	],
	[
		"#211940",
		"#66f4df",
		"#8480bb",
		"#5868ba",
		"#adb6ef",
		"#b77cc8",
		"#4064ac",
		"#494772",
		"#f69cfe",
	],
][i];
const [ink, accent, grass, leaf, wall, brick, roof, road, sunColor] = palette;
const body = document.body;
body.style.setProperty("--ink", ink);
body.style.setProperty("--accent", accent);
body.style.fontFamily = ["system-ui", "Georgia,serif", "monospace"][i];
body.innerHTML = `<header><article><small>${es.street} ${id}</small><h1>${es.names[i]}</h1><p>${es.ideas[i]}</p></article><nav>${Array.from("ABC", (x) => `<a href="../${x}/" ${id === x ? 'aria-current="page"' : ""}>${x}</a>`).join("")}</nav><button id="time"></button></header><footer><aside><small>${es.hint}</small><strong aria-live="polite">${es.select}</strong></aside><button id="move" hidden>${es.move}</button></footer>`;
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-12, 12, 10, -10, 0.1, 150);
camera.position.set(7, 15, 23);
const renderer = new T.WebGLRenderer({ antialias: true });
body.append(renderer.domElement);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.maxPolarAngle = 1.2;
controls.minZoom = 0.65;
controls.maxZoom = 3;
function resize() {
	const ratio = innerWidth / innerHeight;
	const h = Math.max(8, 9 / ratio);
	Object.assign(camera, {
		top: h,
		bottom: -h,
		left: -h * ratio,
		right: h * ratio,
	});
	camera.updateProjectionMatrix();
	renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
	renderer.setSize(innerWidth, innerHeight);
}
resize();
addEventListener("resize", resize);
const sky = new T.HemisphereLight(i === 2 ? 0xb7bdff : 0xfffaff, 0xffdbcb);
const sun = new T.DirectionalLight(sunColor);
sun.position.set(i === 1 ? -14 : 10, [14, 7, 9][i], 6);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
	left: -21,
	right: 21,
	top: 21,
	bottom: -21,
	near: 0.1,
	far: 60,
});
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.035;
scene.add(sky, sun);
const blocks = new T.Group();
const cube = new T.BoxGeometry();
const orb = new T.DodecahedronGeometry(0.55);
const cone = new T.ConeGeometry(0.65, 1, 7);
const glass = "#36546b";
function part(
	x: number,
	y: number,
	z: number,
	w: number,
	h: number,
	d: number,
	color: string,
	parent = blocks,
	geo: T.BufferGeometry = cube,
) {
	const mesh = new T.Mesh(
		geo,
		new T.MeshStandardMaterial({ color, flatShading: true }),
	);
	mesh.position.set(x, y, z);
	mesh.scale.set(w, h, d);
	mesh.castShadow = mesh.receiveShadow = true;
	parent.add(mesh);
	return mesh;
}
part(0, -0.22, 0, 70, 0.4, 70, grass);
part(0, 0, 3, 70, 0.05, 3, road);
part(0, 0, -0.45, 70, 0.14, 3.9, "#e8d8c6");
part(0, 0, 5.25, 70, 0.14, 1.5, wall);
for (let x = -32; x <= 32; x += 2) part(x, 0.03, 3, 1, 0.02, 0.08, wall);
for (let k = 0; k < 6; k++)
	part(6, 0.04, 1.8 + k * 0.48, 1.6, 0.02, 0.24, "#fff8df");
for (let k = 0; k < 13; k++) {
	const x = (k - 6) * 4.3;
	const h = [4, 5.6, 3.6, 6, 4.6][k % 5];
	part(x, h / 2, -4.6, 4, h, 4, k % 2 ? wall : brick);
	part(x, h, -4.6, 4.2, 0.28, 4.2, roof);
	part(x + 0.65, h + 0.3, -5, 1.2, 0.6, 1, wall);
	for (let row = 0; row < Math.floor((h - 1.6) / 1.25); row++) {
		for (const dx of [-1.25, 0, 1.25]) {
			part(x + dx, 2.4 + row * 1.25, -2.58, 0.72, 0.82, 0.1, glass);
			part(x + dx, 1.98 + row * 1.25, -2.51, 0.94, 0.13, 0.25, wall);
		}
	}
	part(x, 0.86, -2.56, 3.4, 1.7, 0.12, glass);
	for (let j = 0; j < 9; j++)
		part(
			x + (j - 4) * 0.42,
			1.77,
			-2.18,
			0.42,
			0.18,
			1,
			j % 2 ? "#fff0ce" : roof,
		).rotation.x = 0.22;
}
for (let k = -10; k <= 10; k++) {
	for (const z of [-1.55, 7.6, 11, -10]) {
		if (z === 7.6 && Math.abs(k) < 3) continue;
		const x = k * 4.3 + 2.1;
		part(x, 1, z, 0.23, 2, 0.23, "#875537");
		part(
			x,
			2,
			z,
			1.5,
			i === 1 ? 3 : 1.9,
			1.5,
			leaf,
			blocks,
			[orb, cone, cube][i],
		);
		part(x + 0.32, 2.6, z, 1, 1.25, 1, grass, blocks, i === 1 ? cone : orb);
	}
}
// Una llamada de dibujo por color para la arquitectura estática.
const batches = new Map<string, T.BufferGeometry[]>();
for (const item of blocks.children) {
	const m = item as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
	m.updateMatrix();
	const key = m.material.color.getHexString();
	const list = batches.get(key) ?? [];
	const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
	list.push(g.applyMatrix4(m.matrix));
	batches.set(key, list);
	m.material.dispose();
}
blocks.clear();
for (const [key, list] of batches) {
	const m = new T.Mesh(
		mergeGeometries(list),
		new T.MeshStandardMaterial({ color: `#${key}`, flatShading: true }),
	);
	m.castShadow = m.receiveShadow = true;
	scene.add(m);
	if (key === glass.slice(1)) m.name = "windows";
}
const cart = new T.Group();
scene.add(cart);
part(0, 0.57, 0, 1.65, 0.68, 0.85, brick, cart);
for (const x of [-0.65, 0.65]) {
	part(x, 1.25, 0, 0.07, 1.2, 0.07, ink, cart);
	part(x, 0.3, 0.43, 0.48, 0.48, 0.2, ink, cart, orb);
}
for (let j = -3; j <= 3; j++)
	part(j * 0.29, 1.83, 0, 0.29, 0.19, 1.23, j % 2 ? accent : roof, cart);
for (let j = -2; j <= 2; j++)
	part(j * 0.26, 1, 0, 0.26, 0.26, 0.3, j % 2 ? "#ff6043" : accent, cart, orb);
const lots = Array.from({ length: 5 }, (_, k) => {
	const m = new T.Mesh(
		new T.BoxGeometry(2.94, 0.035, 1.48),
		new T.MeshBasicMaterial({
			color: accent,
			transparent: true,
			opacity: 0.58,
		}),
	);
	m.position.set((k - 2) * 3.25, 0.1, 0.61);
	scene.add(m);
	return m;
});
cart.position.copy(lots[2].position);
const people = Array.from({ length: 16 }, (_, k) => {
	const p = new T.Group();
	scene.add(p);
	p.scale.setScalar(0.78);
	p.position.z = k % 2 ? 5.25 : -0.68;
	part(
		0,
		0.52,
		0,
		0.48,
		0.84,
		0.48,
		[roof, brick, ink, leaf][k % 4],
		p,
		[new T.CapsuleGeometry(0.28, 0.5, 3, 6), cone, cube][i],
	);
	part(
		0,
		1.04,
		0,
		0.44,
		0.44,
		0.44,
		k % 3 ? "#ffbd91" : "#975b44",
		p,
		i === 2 ? cube : orb,
	);
	part(
		0,
		1.23,
		0.04,
		0.5,
		0.18,
		0.55,
		i === 1 ? road : accent,
		p,
		i === 0 ? orb : cube,
	);
	return p;
});
const move = document.querySelector<HTMLButtonElement>(
	"#move",
) as HTMLButtonElement;
const time = document.querySelector<HTMLButtonElement>(
	"#time",
) as HTMLButtonElement;
let night = i === 2;
function light() {
	sky.intensity = night ? 0.48 : 1.85;
	sun.intensity = night ? 0.62 : 2.25;
	sun.color.set(night ? "#9fb6ff" : sunColor);
	const windows = scene.getObjectByName("windows") as T.Mesh<
		T.BufferGeometry,
		T.MeshStandardMaterial
	>;
	windows.material.emissive.set(night ? sunColor : "#000000");
	time.textContent = night ? es.day : es.night;
}
light();
function toggle() {
	night = !night;
	light();
}
time.onclick = toggle;
setInterval(toggle, 45000);
const ray = new T.Raycaster();
const down = new T.Vector2();
let selected = 2;
renderer.domElement.onpointerdown = (e) => down.set(e.clientX, e.clientY);
renderer.domElement.onclick = (e) => {
	if (down.distanceTo(new T.Vector2(e.clientX, e.clientY)) > 6) return;
	ray.setFromCamera(
		new T.Vector2(
			(e.clientX / innerWidth) * 2 - 1,
			1 - (e.clientY / innerHeight) * 2,
		),
		camera,
	);
	const hit = ray.intersectObjects(lots)[0];
	if (!hit) return;
	selected = lots.indexOf(hit.object as (typeof lots)[number]);
	lots.forEach((l, k) => {
		l.material.color.set(k === selected ? "#ff9248" : accent);
	});
	(document.querySelector("strong") as HTMLElement).textContent =
		`${es.lot} ${selected + 1}`;
	move.hidden = false;
};
move.onclick = () => {
	cart.position.copy(lots[selected].position);
	move.hidden = true;
};
renderer.setAnimationLoop((ms) => {
	people.forEach((p, k) => {
		p.position.x = (((ms * 0.0014 + k * 3.71) % 32) - 16) * (k % 2 ? 1 : -1);
		p.position.y = 0.12 + 0.05 * Math.sin(ms * 0.009 + k);
	});
	controls.update();
	renderer.render(scene, camera);
});
