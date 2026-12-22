import {
	Mesh,
	OrthographicCamera,
	PlaneGeometry,
	Scene,
	ShaderMaterial,
	Vector2,
	WebGLRenderer,
} from "three";

export interface HeroWebGLController {
	setScrollMetrics: (scrollY: number, docHeight: number) => void;
	dispose: () => void;
}

const VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
	vUv = uv;
	gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uScrollY;
uniform float uDocHeight;
uniform float uMode;
uniform float uTheme;
uniform float uSeed;
uniform float uTime;

varying vec2 vUv;

float fiberHash(float n) {
	return fract(sin(n * 127.1 + 311.7) * 43758.5453123);
}

void main() {
	vec2 uv = vUv;
	float aspect = uResolution.x / max(uResolution.y, 1.0);
	float tLight = clamp(uTheme, 0.0, 1.0);
	float modeScale = clamp(uMode, 0.25, 1.0);

	// Progresso global de documento (0.0 no topo -> 1.0 no final)
	float maxScroll = max(uDocHeight - uResolution.y, 1.0);
	float s = clamp(uScrollY / maxScroll, 0.0, 1.0);

	// Paleta Dark (0.0)
	vec3 darkBg = vec3(0.03529, 0.04314, 0.06275);        // #090B10
	vec3 darkFiberFar = vec3(0.48627, 0.52549, 0.60784);  // #7C869B
	vec3 darkFiberNear = vec3(0.79608, 0.82745, 0.89020); // #CBD3E3
	vec3 darkPulse = vec3(0.93333, 0.94118, 0.96078);     // #EEF0F5
	vec3 darkAccent = vec3(0.29804, 0.76471, 0.54118);    // #4CC38A

	// Paleta Light (1.0)
	vec3 lightBg = vec3(0.92549, 0.93725, 0.95686);        // #ECEFF4
	vec3 lightFiberFar = vec3(0.58039, 0.62745, 0.70588);  // #94A0B4
	vec3 lightFiberNear = vec3(0.20000, 0.25490, 0.32941); // #334155
	vec3 lightPulse = vec3(0.06667, 0.07843, 0.10980);     // #11141C
	vec3 lightAccent = vec3(0.07843, 0.42353, 0.20784);    // #146C35

	vec3 fiberFar = mix(darkFiberFar, lightFiberFar, tLight);
	vec3 fiberNear = mix(darkFiberNear, lightFiberNear, tLight);
	vec3 pulseColorBase = mix(darkPulse, lightPulse, tLight);
	vec3 accentColor = mix(darkAccent, lightAccent, tLight);

	// Composição 21:9: mais espaço à esquerda no topo/conteúdo, suavizando na base.
	float heroZone = (1.0 - smoothstep(0.08, 0.28, s)) * step(0.75, uMode);
	float footerZone = smoothstep(0.80, 0.98, s);
	float leftFadeBase = mix(smoothstep(0.26, 0.68, uv.x), smoothstep(0.16, 0.52, uv.x), heroZone);
	float leftFade = mix(leftFadeBase, smoothstep(0.04, 0.20, uv.x), footerZone * 0.65);
	float hoverMask = leftFade;
	float rightFocus = smoothstep(0.28, 0.98, uv.x);
	float verticalMask = smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);

	// Paralaxe contínua em coordenadas de documento (0.85x)
	float SCROLL_PARALLAX = 0.85;
	float bandScale = 920.0;
	float STEP = 0.052;
	float worldTop = (uScrollY * SCROLL_PARALLAX) / bandScale;
	float viewSpanWorld = uResolution.y / bandScale;
	float worldY = worldTop + (1.0 - uv.y) * viewSpanWorld;
	float baseIndex = floor(worldTop / STEP) - 2.0;

	// Profundidade atmosférica sutil apenas no modo escuro.
	vec2 glowCenter = vec2(0.78, 0.54);
	vec2 gVec = vec2((uv.x - glowCenter.x) * aspect, uv.y - glowCenter.y);
	float atmo = exp(-dot(gVec, gVec) * 2.2) * (1.0 - tLight) * modeScale;
	vec3 darkBase = darkBg + vec3(0.018, 0.026, 0.036) * atmo;
	vec3 color = mix(darkBase, lightBg, tLight);

	vec3 darkAccum = vec3(0.0);
	float lightInk = 0.0;
	vec3 lightInkColor = vec3(0.0);
	float lightWeightSum = 0.0001;

	const int VISIBLE_BANDS = 26;

	for (int i = 0; i < VISIBLE_BANDS; i++) {
		float k = baseIndex + float(i);
		float ks = k + uSeed;
		float h1 = fiberHash(ks * 1.13 + 1.0);
		float h2 = fiberHash(ks * 1.37 + 23.0);
		float h3 = fiberHash(ks * 1.71 + 57.0);
		float h4 = fiberHash(ks * 1.97 + 91.0);

		float layerRoll = fiberHash(ks * 2.31 + 11.0);
		float layer = layerRoll < 0.36 ? 0.0 : (layerRoll < 0.72 ? 0.5 : 1.0);

		float yBaseWorld = (k + fract(uSeed * 0.37)) * STEP + (h1 - 0.5) * 0.036;

		// Ondulação orgânica lenta.
		float freq1 = mix(2.2, 4.1, h1);
		float freq2 = mix(4.8, 7.6, h2);
		float phase = h3 * 6.2831853;
		float amp1 = mix(0.016, 0.034, layer) * (0.65 + 0.65 * h2);
		float amp2 = mix(0.005, 0.013, layer) * (0.55 + 0.70 * h4);
		float waveSpeed1 = mix(0.08, 0.17, h1) * (0.7 + 0.5 * layer);
		float waveSpeed2 = mix(0.11, 0.24, h3) * (0.6 + 0.6 * layer);

		float waveEnvelope = 0.32 + 0.68 * rightFocus;
		float wave =
			sin(uv.x * freq1 + phase + uTime * waveSpeed1) * amp1 +
			sin(uv.x * freq2 - phase * 1.35 + uTime * waveSpeed2) * amp2;

		float yCurveWorld = yBaseWorld + wave * waveEnvelope;
		float yCurveScreen = 1.0 - ((yCurveWorld - worldTop) / max(viewSpanWorld, 0.001));

		// Deflexão suave C^inf avaliada na curva (sem tearing de sinal)
		vec2 curveToPtr = vec2((uv.x - uPointer.x) * aspect, yCurveScreen - uPointer.y);
		float distSq = dot(curveToPtr, curveToPtr);
		float radialFalloff = exp(-distSq * 9.5) * uPointerActive * hoverMask;
		float smoothSign = curveToPtr.y / sqrt(curveToPtr.y * curveToPtr.y + 0.0045);
		float deflect = smoothSign * radialFalloff * mix(0.012, 0.028, layer);
		float yFinalScreen = yCurveScreen + deflect;

		float d = abs(uv.y - yFinalScreen);

		// Anti-aliasing fino: núcleo nítido + halo ultracontido.
		float coreWidth = mix(0.00058, 0.00128, layer);
		float core = smoothstep(coreWidth * 2.4, coreWidth * 0.3, d);
		float halo = exp(-d * mix(250.0, 135.0, layer)) * mix(0.06, 0.14, layer);

		vec3 baseTone = mix(fiberFar, fiberNear, layer);
		float baseAlpha = mix(0.14, 0.30, layer) * (0.78 + 0.32 * h4);

		// Pulso / pacote assíncrono (~25% verde-link).
		float isGreen = step(0.75, h4);
		float pulseSpeed = mix(0.045, 0.115, h2) * (0.75 + 0.55 * layer);
		float pulseScale = mix(0.55, 0.92, h1);
		float pPhase = fract(uv.x * pulseScale - uTime * pulseSpeed + h3);

		float tail = smoothstep(0.0, 0.11, pPhase) * smoothstep(0.18, 0.11, pPhase);
		float head = exp(-abs(pPhase - 0.11) * 165.0);
		float packet = clamp(tail * 0.65 + head * 1.1, 0.0, 1.35);

		vec3 pCol = mix(pulseColorBase, accentColor, isGreen);
		float pulseStrength = mix(0.32, 0.72, layer) * (isGreen > 0.5 ? 1.15 : 0.85);
		float pulseShape = core * 1.1 + exp(-d * mix(180.0, 95.0, layer)) * 0.45;

		// Nó de sincronização discreto.
		float syncX = mix(0.56, 0.92, h2);
		float dSync = length(vec2((uv.x - syncX) * aspect, uv.y - yFinalScreen));
		float syncDot = smoothstep(0.0045, 0.0012, dSync) * step(0.52, h3);

		// Glow suave na vizinhança imediata do ponteiro.
		float pGlowEnv = exp(-distSq * 18.0) * uPointerActive * hoverMask;

		// Acumulação Dark (aditiva)
		vec3 dLine = baseTone * (core * baseAlpha + halo * baseAlpha * 1.35);
		vec3 dPacket = pCol * packet * pulseShape * pulseStrength;
		vec3 dSyncCol = pCol * syncDot * mix(0.18, 0.42, layer);
		vec3 dPointer = accentColor * (core + halo * 0.8) * pGlowEnv * mix(0.16, 0.36, layer);
		darkAccum += dLine + dPacket + dSyncCol + dPointer;

		// Acumulação Light (mistura escurecedora limpa sobre #F4F5F7)
		float lLineA = (core * baseAlpha * 1.15 + halo * baseAlpha * 0.65);
		float lPacketA = clamp(packet * pulseShape * pulseStrength * 0.85, 0.0, 0.85);
		float lSyncA = syncDot * mix(0.24, 0.52, layer);
		float lPointerA = (core + halo * 0.55) * pGlowEnv * mix(0.18, 0.42, layer);

		float fiberTotalA = clamp(lLineA + lPacketA + lSyncA + lPointerA, 0.0, 1.0);
		vec3 fiberTint = baseTone * lLineA + pCol * (lPacketA + lSyncA) + accentColor * lPointerA;
		lightInk = max(lightInk, fiberTotalA);
		lightInkColor += fiberTint;
		lightWeightSum += fiberTotalA;
	}

	float scrollAtten = mix(1.0, 0.58, smoothstep(0.10, 0.30, s));
	float masterMask = leftFade * verticalMask * modeScale * scrollAtten;

	// Dark: soma luminosa controlada.
	vec3 darkFinal = color + darkAccum * masterMask;

	// Light: mistura escurecedora limpa sobre #ECEFF4.
	vec3 avgLightTint = lightInkColor / lightWeightSum;
	float lightAlpha = clamp(lightInk * masterMask * 0.78, 0.0, 0.66);
	vec3 lightFinal = mix(lightBg, avgLightTint, lightAlpha);

	vec3 finalColor = mix(darkFinal, lightFinal, tLight);
	gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);
}
`;

function getResolvedThemeValue(): number {
	return document.documentElement.dataset.theme === "light" ? 1.0 : 0.0;
}

function getAmbientModeValue(container: HTMLElement): number {
	return container.dataset.ambientMode === "subtle" ? 0.42 : 1.0;
}

export function initHeroWebGL(
	container: HTMLElement,
): HeroWebGLController | null {
	const canvas = document.createElement("canvas");
	canvas.className = "hero-webgl-canvas";
	canvas.setAttribute("aria-hidden", "true");

	container.append(canvas);

	let renderer: WebGLRenderer;
	try {
		renderer = new WebGLRenderer({
			canvas,
			alpha: false,
			antialias: false,
			powerPreference: "high-performance",
		});
	} catch {
		canvas.remove();
		return null;
	}

	const maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
	renderer.setPixelRatio(maxPixelRatio);

	const scene = new Scene();
	const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
	const geometry = new PlaneGeometry(2, 2);

	const resolution = new Vector2(1, 1);
	const pointerUniform = new Vector2(0.75, 0.5);

	let targetTheme = getResolvedThemeValue();
	let currentTheme = targetTheme;

	const sessionSeed = Math.random() * 997.0;
	const initialTime = 12.0 + Math.random() * 120.0;

	const initialDocHeight = Math.max(
		document.documentElement.scrollHeight,
		window.innerHeight,
		1,
	);

	const material = new ShaderMaterial({
		vertexShader: VERTEX_SHADER,
		fragmentShader: FRAGMENT_SHADER,
		uniforms: {
			uResolution: { value: resolution },
			uPointer: { value: pointerUniform },
			uPointerActive: { value: 0 },
			uScrollY: { value: window.scrollY || 0 },
			uDocHeight: { value: initialDocHeight },
			uMode: { value: getAmbientModeValue(container) },
			uTheme: { value: currentTheme },
			uSeed: { value: sessionSeed },
			uTime: { value: initialTime },
		},
		depthTest: false,
		depthWrite: false,
	});

	const mesh = new Mesh(geometry, material);
	scene.add(mesh);

	let disposed = false;
	let isTabVisible = !document.hidden;
	let rafId = 0;
	const startTime = performance.now();

	let targetPointerX = 0.75;
	let targetPointerY = 0.5;
	let currentPointerX = 0.75;
	let currentPointerY = 0.5;
	let targetPointerActive = 0;
	let currentPointerActive = 0;
	let scrollYValue = window.scrollY || 0;
	let docHeightValue = initialDocHeight;

	const updateSize = (): void => {
		if (disposed) return;
		const rect = container.getBoundingClientRect();
		const width = Math.max(1, Math.round(rect.width));
		const height = Math.max(1, Math.round(rect.height));
		renderer.setSize(width, height, false);
		resolution.set(width, height);
		docHeightValue = Math.max(document.documentElement.scrollHeight, height, 1);
	};

	const renderOnce = (now: number): void => {
		if (disposed) return;
		currentPointerX += (targetPointerX - currentPointerX) * 0.1;
		currentPointerY += (targetPointerY - currentPointerY) * 0.1;
		currentPointerActive += (targetPointerActive - currentPointerActive) * 0.08;

		pointerUniform.set(currentPointerX, currentPointerY);
		const activeUniform = material.uniforms.uPointerActive;
		if (activeUniform) {
			activeUniform.value = currentPointerActive;
		}
		const scrollYUniform = material.uniforms.uScrollY;
		if (scrollYUniform) {
			scrollYUniform.value = scrollYValue;
		}
		const docHeightUniform = material.uniforms.uDocHeight;
		if (docHeightUniform) {
			docHeightUniform.value = docHeightValue;
		}
		const themeUniform = material.uniforms.uTheme;
		if (themeUniform) {
			themeUniform.value = currentTheme;
		}
		const timeUniform = material.uniforms.uTime;
		if (timeUniform) {
			timeUniform.value = initialTime + (now - startTime) * 0.001;
		}

		renderer.render(scene, camera);
	};

	const stopLoop = (): void => {
		if (rafId !== 0) {
			window.cancelAnimationFrame(rafId);
			rafId = 0;
		}
	};

	const tick = (now: number): void => {
		if (disposed || !isTabVisible) {
			rafId = 0;
			return;
		}
		renderOnce(now);
		rafId = window.requestAnimationFrame(tick);
	};

	const startLoop = (): void => {
		if (disposed || !isTabVisible || rafId !== 0) return;
		rafId = window.requestAnimationFrame(tick);
	};

	const onPointerMove = (event: PointerEvent): void => {
		if (event.pointerType === "touch") return;
		const rect = container.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) return;
		const nx = (event.clientX - rect.left) / rect.width;
		const ny = 1.0 - (event.clientY - rect.top) / rect.height;
		if (nx >= -0.05 && nx <= 1.05 && ny >= -0.05 && ny <= 1.05) {
			targetPointerX = Math.max(0, Math.min(1, nx));
			targetPointerY = Math.max(0, Math.min(1, ny));
			targetPointerActive = 1;
		} else {
			targetPointerActive = 0;
		}
	};

	const resetPointer = (): void => {
		targetPointerActive = 0;
	};

	const syncTheme = (): void => {
		const next = getResolvedThemeValue();
		if (next === targetTheme && next === currentTheme) return;
		targetTheme = next;
		currentTheme = next;
		const themeUniform = material.uniforms.uTheme;
		if (themeUniform) {
			themeUniform.value = currentTheme;
		}
		if (!disposed) {
			renderOnce(performance.now());
		}
	};

	const onVisibilityChange = (): void => {
		isTabVisible = !document.hidden;
		if (isTabVisible) {
			startLoop();
		} else {
			stopLoop();
		}
	};

	const themeObserver =
		typeof MutationObserver !== "undefined"
			? new MutationObserver(syncTheme)
			: null;
	themeObserver?.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["data-theme"],
	});

	const resizeObserver =
		typeof ResizeObserver !== "undefined"
			? new ResizeObserver(() => updateSize())
			: null;
	resizeObserver?.observe(container);

	const onContextLost = (event: Event): void => {
		event.preventDefault();
		stopLoop();
		canvas.classList.remove("is-ready");
		container.classList.remove("is-webgl-ready");
		canvas.remove();
		dispose();
	};

	window.addEventListener("pointermove", onPointerMove, { passive: true });
	window.addEventListener("blur", resetPointer);
	window.addEventListener("themechange", syncTheme);
	document.documentElement.addEventListener("pointerleave", resetPointer);
	document.addEventListener("visibilitychange", onVisibilityChange);
	canvas.addEventListener("webglcontextlost", onContextLost);

	const dispose = (): void => {
		if (disposed) return;
		disposed = true;
		stopLoop();
		container.classList.remove("is-webgl-ready");
		themeObserver?.disconnect();
		resizeObserver?.disconnect();
		window.removeEventListener("pointermove", onPointerMove);
		window.removeEventListener("blur", resetPointer);
		window.removeEventListener("themechange", syncTheme);
		document.documentElement.removeEventListener("pointerleave", resetPointer);
		document.removeEventListener("visibilitychange", onVisibilityChange);
		canvas.removeEventListener("webglcontextlost", onContextLost);

		geometry.dispose();
		material.dispose();
		renderer.dispose();
	};

	updateSize();
	renderOnce(startTime);

	const programs = renderer.info.programs;
	const hasShaderError = Array.isArray(programs)
		? programs.some((item) => {
				const diag = (item as { diagnostics?: { runnable?: boolean } })
					.diagnostics;
				return diag !== undefined && diag.runnable === false;
			})
		: false;

	if (hasShaderError) {
		canvas.classList.remove("is-ready");
		container.classList.remove("is-webgl-ready");
		canvas.remove();
		dispose();
		return null;
	}

	canvas.classList.add("is-ready");
	container.classList.add("is-webgl-ready");
	startLoop();

	return {
		setScrollMetrics(scrollY: number, docHeight: number): void {
			scrollYValue = Math.max(0, scrollY);
			if (docHeight > 0) {
				docHeightValue = docHeight;
			}
		},
		dispose,
	};
}
