// Procedural stained glass: one full-screen fragment shader.
// Styles: 0 organic cells (voronoi), 1 geometric arcs (recursive split), 2 ribbons.

export const vert = /* glsl */ `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

export const frag = /* glsl */ `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_light;      // light behind the glass, in uv space
uniform int u_style;
uniform int u_style2;     // style being swapped in, piece by piece
uniform float u_mix;      // 0..1 progress of that swap
uniform vec3 u_lightCol;  // tint of the light (white day, orange sunset)
uniform float u_night;    // 0 day .. 1 night: ambient light drops away
uniform float u_seed;
uniform float u_scale;     // pattern units across screen height
uniform float u_lead;      // lead line width in device px
uniform float u_clear;     // share of clear (uncoloured) pieces
uniform float u_streak;    // wispy streaks inside the glass
uniform float u_rough;     // hammered surface / refraction
uniform float u_warp;      // hand-cut wobble of the lines
uniform float u_glow;      // light strength
uniform float u_drift;     // slow movement of the pattern
uniform vec3 u_pal[6];
uniform vec3 u_leadCol;
uniform vec3 u_clearCol;

out vec4 o;

float h1(vec2 p) {
	p = fract((p + u_seed * 0.731) * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}
vec2 h2(vec2 p) { float n = h1(p); return vec2(n, h1(p + n + 17.0)); }

float vnoise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
	float a = 0.5, s = 0.0;
	for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= 0.5; }
	return s;
}

// Organic cells. Returns distance to the nearest lead line in pattern units (iq's voronoi edges).
float cells(vec2 x, out vec2 id) {
	vec2 n = floor(x), f = fract(x), mg = vec2(0), mr = vec2(0);
	float md = 8.0;
	for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
		vec2 g = vec2(i, j), r = g + 0.15 + 0.7 * h2(n + g) - f;
		float d = dot(r, r);
		if (d < md) { md = d; mr = r; mg = g; }
	}
	md = 8.0;
	for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
		vec2 g = mg + vec2(i, j), r = g + 0.15 + 0.7 * h2(n + g) - f;
		if (dot(mr - r, mr - r) > 1e-5) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
	}
	id = n + mg;
	return md;
}

// Geometric panel: recursive rectangle splits with quarter and half circles.
float geo(vec2 p, out vec2 id) {
	vec2 lo = floor(p), hi = lo + 1.0, key = lo;
	for (int i = 0; i < 5; i++) {
		vec2 sz = hi - lo;
		if (min(sz.x, sz.y) < 0.16 || (i > 1 && h1(key + 3.3) < 0.25)) break;
		float cut = mix(0.3, 0.7, h1(key + 9.7));
		float r = h1(key + 1.1);
		bool vert = sz.x > sz.y ? r < 0.85 : r < 0.15;
		float side;
		if (vert) { float c = mix(lo.x, hi.x, cut); side = step(c, p.x); if (side < 0.5) hi.x = c; else lo.x = c; }
		else      { float c = mix(lo.y, hi.y, cut); side = step(c, p.y); if (side < 0.5) hi.y = c; else lo.y = c; }
		key = h2(key + side + float(i) * 5.7) * 97.0;
	}
	vec2 sz = hi - lo;
	float e = min(min(p.x - lo.x, hi.x - p.x), min(p.y - lo.y, hi.y - p.y));
	id = key;
	float a = h1(key + 21.0);
	if (a < 0.55) {
		vec2 c; float R;
		if (a < 0.4) { // quarter circle from a corner
			float k = floor(h1(key + 4.4) * 4.0);
			c = vec2(mod(k, 2.0) < 1.0 ? lo.x : hi.x, k < 2.0 ? lo.y : hi.y);
			R = min(sz.x, sz.y) * mix(0.75, 1.0, h1(key + 6.6));
		} else {       // half circle on the bottom or top edge
			c = vec2((lo.x + hi.x) * 0.5, h1(key + 8.8) < 0.5 ? lo.y : hi.y);
			R = min(sz.x * 0.5, sz.y) * 0.9;
		}
		float d = length(p - c);
		e = min(e, abs(d - R));
		if (d < R) id = key + 13.0;
	}
	return e;
}

// Flowing ribbons with cross cuts. Returns distance in device px directly.
float ribbons(vec2 p, out vec2 id) {
	float y = p.y + 0.35 * sin(p.x * 1.3 + u_seed) + 0.22 * sin(p.x * 2.7 + u_seed * 2.0) + 0.6 * (fbm(p * 0.35) - 0.5);
	y *= 2.2; // ribbon density
	float b = floor(y), fy = fract(y);
	float ey = min(fy, 1.0 - fy) / length(vec2(dFdx(y), dFdy(y)));
	float segLen = mix(1.0, 2.6, h1(vec2(b, 1.0)));
	float sx = (p.x + 0.4 * (fy - 0.5)) / segLen + h1(vec2(b, 2.0));
	float fx = fract(sx);
	float ex = min(fx, 1.0 - fx) / length(vec2(dFdx(sx), dFdy(sx)));
	id = vec2(b, floor(sx));
	return min(ey, ex);
}

float pattern(int style, vec2 p, float upx, out vec2 id) {
	if (style == 0) return cells(p, id) / upx;
	if (style == 1) return geo(p, id) / upx;
	return ribbons(p, id);
}

void main() {
	vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
	float upx = u_scale / u_res.y; // pattern units per device px
	vec2 p = uv * u_scale + u_seed * 3.17;
	p += u_warp * (vec2(fbm(p * 0.6 + u_time * u_drift), fbm(p * 0.6 + 5.2 - u_time * u_drift)) - 0.5);

	vec2 id;
	float edgePx = pattern(u_style, p, upx, id);
	if (u_mix > 0.0) {
		// ponytail: renders both patterns during a swap; fine for one full-screen pass
		vec2 id2;
		float e2 = pattern(u_style2, p, upx, id2);
		if (h1(id2 + 9.1) < u_mix) { id = id2 + 50.0; edgePx = e2; }
	}

	// Glass colour per piece
	vec3 col = u_pal[int(h1(id) * 5.999)];
	bool clear = h1(id + 3.3) < u_clear;
	if (clear) col = u_clearCol;
	col *= 0.9 + 0.2 * h1(id + 5.5);

	// Streaks along a per-piece direction
	float ang = h1(id + 7.7) * 6.2831;
	vec2 dir = vec2(cos(ang), sin(ang));
	float s = fbm(vec2(dot(p, dir) * 0.8, dot(p, vec2(-dir.y, dir.x)) * 10.0) + id);
	col *= mix(1.0, 0.6 + 0.8 * s, u_streak * (clear ? 0.35 : 1.0));

	// Hammered surface: bump normal from noise
	vec2 q = p * 7.0, ex = vec2(0.02, 0.0);
	vec2 g = vec2(fbm(q + ex) - fbm(q - ex), fbm(q + ex.yx) - fbm(q - ex.yx)) / 0.04;
	vec3 n = normalize(vec3(-g * u_rough * 0.15, 1.0));

	// Backlight. Glass is lit evenly by the sky behind it; the sun (u_light) only shows
	// as a small bright core with a halo, refracted by the hammered surface.
	vec2 lp = uv + n.xy * 0.06 * u_rough;
	float d = length(lp - u_light);
	float sky = mix(0.95, 0.05, u_night) * (0.85 + 0.2 * exp(-d * 1.5));
	float halo = exp(-d * d * mix(6.0, 4.5, u_night)) * mix(0.5, 1.1, u_night);
	float core = exp(-d * d * 60.0);
	vec3 skyCol = mix(vec3(1.0), u_lightCol, mix(0.5, 1.0, u_night)); // by day the sky takes half the light's tint; at night the room light tints it fully
	col *= sky * skyCol + u_glow * (halo + 2.0 * core) * u_lightCol;
	col += pow(max(dot(n, normalize(vec3(0.4, 0.6, 1.0))), 0.0), 40.0) * 0.12 * u_rough;
	col = clamp(col, 0.0, 1.0);

	// Lead came: rounded bead with a highlight
	float half_ = max(u_lead * 0.5, 0.001);
	float t = clamp(edgePx / half_, 0.0, 1.0);
	vec3 lead = u_leadCol * (0.75 + 0.5 * sqrt(1.0 - t * t)) + pow(1.0 - t, 6.0) * 0.05; // faint bead highlight: reads black, not silver
	float m = u_lead < 0.5 ? 1.0 : smoothstep(half_ - 0.75, half_ + 0.75, edgePx);
	col = mix(lead, col, m);

	// Bloom: a bright sun spills over the lead lines, like in a photo
	col += u_lightCol * exp(-d * d * 20.0) * 0.3 * u_glow * mix(0.25, 1.0, m); // mostly on the glass, so the lead stays dark

	o = vec4(min(col, 1.0), 1.0);
}`;
