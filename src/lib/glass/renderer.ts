import { vert, frag } from './shader.js';

export const palettes: Record<string, string[]> = {
	'Sunset window': ['#1f3fbf', '#d62f2f', '#e9b44c', '#2bb3b1', '#1b2a6b', '#f1e9d2'],
	Iridescent: ['#cfe8f0', '#d9c8f0', '#c8f0dc', '#f6d3dc', '#b9d4f5', '#f3f0e6'],
	Cobalt: ['#1c3fd6', '#2f56e8', '#3a4fc9', '#5b79f0', '#2741a8', '#6d6ff2'],
	Teal: ['#1aa59a', '#27b5a8', '#12807a', '#3cc4b6', '#1e9c8f', '#5fd0c4'],
	Garden: ['#2f9e44', '#63b52f', '#a9c23f', '#1f7a3a', '#c9d98a', '#e4ecd8'],
	Ember: ['#c8102e', '#e8432c', '#f07a2a', '#a50f2a', '#d9381e', '#f2a03d'],
	Blush: ['#f4c6cf', '#efb3c0', '#f8d8de', '#e9a3b3', '#f6cdd5', '#fbe4e8'],
	Brand: ['#2a4fd1', '#6f78d6', '#2aa29a', '#3f9a4f', '#e8b44a', '#d23b30'],
	// two-colour families with a light accent, for the geometric arcs on the home page
	'Amber & teal': ['#e8a33a', '#f2c35b', '#16867c', '#2bb3a6', '#c9772a', '#f4ead2'],
	'Cobalt & gold': ['#1c3fd6', '#2f56e8', '#e8b44a', '#f2cf6e', '#1b2a8b', '#f1e9d2'],
	'Rose & sage': ['#d9798b', '#ec9fae', '#7fa37a', '#a8c49a', '#b85a6e', '#f3e6e0'],
	'Plum & ochre': ['#6b2f6e', '#8d4a8f', '#d99a2b', '#e9b955', '#4b1f52', '#efe2c8'],
	'Ruby & blue': ['#b3132f', '#d8364a', '#2a5bd1', '#5b82e8', '#7d0f25', '#f2e9da'],
	'Moss & honey': ['#3f7a3a', '#5e9b45', '#e3b23c', '#f0cd6b', '#2b5a2d', '#eef0dc']
};

export type Params = {
	style: number; palette: string; seed: number; scale: number; lead: number; clear: number;
	streak: number; rough: number; warp: number; glow: number; drift: number; solder: boolean;
};
const base = { seed: 7, streak: 0.6, rough: 0.5, glow: 0.1, drift: 0, solder: false };
// Presets: organic ones first (Tessa prefers the soft shapes of her mirrors to straight window lines; big calm pieces,
// clear glass between colour), then ones lifted from her actual pieces.
export const presets: Record<string, Params> = {
	'Pebbles': { ...base, style: 0, palette: 'Rose & sage', scale: 2.4, lead: 8, clear: 0.45, warp: 0.35 },
	'Puddles': { ...base, style: 0, palette: 'Rose & sage', scale: 1.6, lead: 8, clear: 0.55, warp: 0.9 },
	'Soft mosaic': { ...base, style: 0, palette: 'Blush', scale: 3.5, lead: 7, clear: 0.35, warp: 0.6, rough: 0.8 },
	'Rivers': { ...base, style: 2, palette: 'Rose & sage', scale: 2.2, lead: 8, clear: 0.45, warp: 0.5 },
	'Waves': { ...base, style: 2, palette: 'Teal', scale: 1.5, lead: 8, clear: 0.5, warp: 0.9 },
	'Teal round mirror': { ...base, style: 0, palette: 'Teal', scale: 5, lead: 7, clear: 0.7, warp: 0.5 },
	'Sunset window': { ...base, style: 1, palette: 'Sunset window', scale: 2.2, lead: 8, clear: 0.35, warp: 0.05, streak: 0.3 },
	'Blue river': { ...base, style: 2, palette: 'Cobalt', scale: 3.5, lead: 7, clear: 0.5, warp: 0.3 },
	'Garden door': { ...base, style: 1, palette: 'Garden', scale: 1.6, lead: 6, clear: 0.45, warp: 0.02, rough: 1.2 },
	'Ember arcs': { ...base, style: 1, palette: 'Ember', scale: 3, lead: 7, clear: 0.4, warp: 0.08 },
	'Blush ribbons': { ...base, style: 2, palette: 'Blush', scale: 2.5, lead: 8, clear: 0.15, warp: 0.5 },
	'Brand mosaic': { ...base, style: 0, palette: 'Brand', scale: 7, lead: 6, clear: 0.3, warp: 0.4 }
};


export const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const ints = new Set(['u_style', 'u_style2']);

/** Uniform values keyed by name (u_*); `u_res` and `u_time` are set for you. Lead width is in CSS px. */
export type Uniforms = Record<string, number | number[]>;

/** Full-screen glass on a canvas. Calls `frame` every animation frame for uniforms. Returns a stop function, or null without WebGL2. */
export function runGlass(canvas: HTMLCanvasElement, frame: (t: number) => Uniforms): (() => void) | null {
	const gl = canvas.getContext('webgl2');
	if (!gl) return null;
	const sh = (type: number, src: string) => {
		const s = gl.createShader(type)!;
		gl.shaderSource(s, src);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
		return s;
	};
	const prog = gl.createProgram()!;
	gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert));
	gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
	gl.linkProgram(prog);
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
	gl.useProgram(prog);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	const locs = new Map<string, WebGLUniformLocation | null>();
	const loc = (n: string) => (locs.has(n) ? locs.get(n)! : locs.set(n, gl.getUniformLocation(prog, n)).get(n)!);

	// Touch screens (phones, tablets) render at 1x: ~2.25x fewer pixels than 1.5x and hard to tell apart on soft glass;
	// their GPUs are what makes the scroll zoom choppy.
	const maxDpr = matchMedia('(pointer: coarse)').matches ? 1 : 1.5;
	let raf = 0;
	let last = ''; // the uniforms of the frame on screen: redraw only when something changed (scroll, mouse, theme, size)
	const tick = (ms: number) => {
		raf = requestAnimationFrame(tick);
		const dpr = Math.min(devicePixelRatio, maxDpr);
		const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
		if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
		gl.viewport(0, 0, w, h);
		const t = ms / 1000;
		const u: Uniforms = { u_res: [w, h], u_time: t, u_mix: 0, u_style2: 0, u_night: 0, u_lightCol: [1, 1, 1], ...frame(t) };
		u.u_lead = (u.u_lead as number) * dpr;
		if (!u.u_drift) delete u.u_time; // the pattern only moves with drift; otherwise time changes nothing
		const key = JSON.stringify(u);
		if (key === last) return;
		last = key;
		for (const [k, v] of Object.entries(u)) {
			const l = loc(k);
			if (ints.has(k)) gl.uniform1i(l, v as number);
			else if (typeof v === 'number') gl.uniform1f(l, v);
			else if (v.length === 2) gl.uniform2fv(l, v);
			else gl.uniform3fv(l, v);
		}
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};
	raf = requestAnimationFrame(tick);
	return () => cancelAnimationFrame(raf);
}
