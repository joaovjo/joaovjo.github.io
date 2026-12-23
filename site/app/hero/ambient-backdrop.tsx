import { prepareShader } from "@vgpu/wgsl/prepare";
import { useEffect, useRef, useState } from "react";
import { effect, frameLoop, init, surface, uniforms } from "vgpu";
import { cn } from "../utils/cn.ts";

const BAND_COUNT = 26;
const BAND_STRIDE = 5;
const BAND_SCALE = 920;
const BAND_STEP = 0.052;

/** Same distribution as the shader's former hash, now computed once on the CPU. */
function fiberHash(n: number): number {
	const value = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
	return value - Math.floor(value);
}

/**
 * Fullscreen ambient fiber shader on WebGPU (vGPU). It replaces the former
 * three.js/WebGL renderer: same visual language, a fraction of the weight.
 *
 * Rendering is visibility-driven: the loop runs at 30 fps only while the tab is
 * visible and the stage is on screen, and it never starts for
 * prefers-reduced-motion. Where WebGPU is unavailable the static SVG fibers
 * stay visible as the fallback.
 */
export function AmbientBackdrop({
	mode,
	className,
}: {
	mode: "hero" | "subtle";
	className?: string;
}) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		if (!("gpu" in navigator)) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		let cancelled = false;
		let cleanup: (() => void) | undefined;

		const setup = async (): Promise<void> => {
			let gpu: Awaited<ReturnType<typeof init>> | null = null;
			try {
				gpu = await init();
				if (cancelled) {
					gpu.dispose();
					return;
				}
				const context = gpu;

				const surf = surface(context, canvas, {
					autoResize: true,
					// Supersampling beyond 1x is invisible for a soft ambient
					// gradient and costs pixels quadratically.
					dpr: Math.min(window.devicePixelRatio || 1, 1),
					alphaMode: "opaque",
				});
				const seed = Math.random() * 997;
				const initialTime = 12 + Math.random() * 120;
				const bandValues = new Float32Array(BAND_COUNT * BAND_STRIDE);
				let lastBaseIndex = Number.NaN;

				const globals = uniforms(context, {
					uResX: 1,
					uResY: 1,
					uPointerX: 0.75,
					uPointerY: 0.5,
					uPointerActive: 0,
					uScrollY: 0,
					uDocHeight: 1,
					uMode: mode === "subtle" ? 0.42 : 1,
					uTheme: document.documentElement.dataset.theme === "light" ? 1 : 0,
					uSeed: seed,
					uTime: initialTime,
					uBands: bandValues,
				});
				const fx = effect(context, prepareShader(FIBER_WGSL));
				fx.set({ globals });

				surf.onResize((event) => {
					globals.set({ uResX: event.width, uResY: event.height });
				});
				globals.set({
					uResX: canvas.clientWidth || 1,
					uResY: canvas.clientHeight || 1,
				});

				let targetPointerX = 0.75;
				let targetPointerY = 0.5;
				let pointerX = 0.75;
				let pointerY = 0.5;
				let pointerActive = 0;
				let targetPointerActive = 0;
				let themeValue =
					document.documentElement.dataset.theme === "light" ? 1 : 0;
				const startTime = performance.now();

				const update = (): void => {
					pointerX += (targetPointerX - pointerX) * 0.1;
					pointerY += (targetPointerY - pointerY) * 0.1;
					pointerActive += (targetPointerActive - pointerActive) * 0.08;
					const themeTarget =
						document.documentElement.dataset.theme === "light" ? 1 : 0;
					themeValue += (themeTarget - themeValue) * 0.06;
					const now = performance.now();
					const scrollY = window.scrollY || 0;
					globals.set({
						uTime: initialTime + (now - startTime) * 0.001,
						uPointerX: pointerX,
						uPointerY: pointerY,
						uPointerActive: pointerActive,
						uScrollY: scrollY,
						uDocHeight: Math.max(
							document.documentElement.scrollHeight,
							window.innerHeight,
							1,
						),
						uTheme: themeValue,
					});

					// Per-band pseudo-random values only change when scrolling
					// crosses a band boundary: compute them on the CPU instead of
					// calling sin() 4x per band per pixel on the GPU.
					const baseIndex =
						Math.floor((scrollY * 0.85) / BAND_SCALE / BAND_STEP) - 2;
					if (baseIndex !== lastBaseIndex) {
						lastBaseIndex = baseIndex;
						for (let i = 0; i < BAND_COUNT; i += 1) {
							const ks = baseIndex + i + seed;
							const offset = i * BAND_STRIDE;
							bandValues[offset] = fiberHash(ks * 1.13 + 1.0);
							bandValues[offset + 1] = fiberHash(ks * 1.37 + 23.0);
							bandValues[offset + 2] = fiberHash(ks * 1.71 + 57.0);
							bandValues[offset + 3] = fiberHash(ks * 1.97 + 91.0);
							bandValues[offset + 4] = fiberHash(ks * 2.31 + 11.0);
						}
						globals.set({ uBands: bandValues });
					}
				};

				let loop: { stop: () => void } | null = null;
				let lastInteraction = performance.now();
				let tickCount = 0;
				const markInteraction = (): void => {
					lastInteraction = performance.now();
				};
				const start = (): void => {
					if (loop) return;
					loop = frameLoop(
						context,
						(frame) => {
							if (document.hidden || !document.hasFocus()) return;
							// Idle pages drop to a third of the frame rate: the
							// waves move slowly enough that this is invisible.
							const idle = performance.now() - lastInteraction > 4000;
							tickCount += 1;
							if (idle && tickCount % 3 !== 0) return;
							update();
							frame.pass(surf, fx);
						},
						{ fps: mode === "hero" ? 24 : 12 },
					);
				};
				const stop = (): void => {
					loop?.stop();
					loop = null;
				};

				let visible = true;
				const observer = new IntersectionObserver((entries) => {
					visible = entries.some((entry) => entry.isIntersecting);
					if (document.hidden) return;
					if (visible) start();
					else stop();
				});
				observer.observe(canvas);

				const onPointerMove = (event: PointerEvent): void => {
					if (event.pointerType === "touch") return;
					markInteraction();
					const rect = canvas.getBoundingClientRect();
					if (rect.width <= 0 || rect.height <= 0) return;
					targetPointerX = (event.clientX - rect.left) / rect.width;
					targetPointerY = 1 - (event.clientY - rect.top) / rect.height;
					targetPointerActive = 1;
				};
				const onPointerLeave = (): void => {
					targetPointerActive = 0;
				};
				const onVisibility = (): void => {
					if (document.hidden) stop();
					else if (visible) start();
				};

				window.addEventListener("pointermove", onPointerMove, {
					passive: true,
				});
				window.addEventListener("scroll", markInteraction, {
					passive: true,
				});
				document.addEventListener("pointerleave", onPointerLeave);
				document.addEventListener("visibilitychange", onVisibility);

				if (cancelled) {
					observer.disconnect();
					window.removeEventListener("pointermove", onPointerMove);
					window.removeEventListener("scroll", markInteraction);
					document.removeEventListener("pointerleave", onPointerLeave);
					document.removeEventListener("visibilitychange", onVisibility);
					context.dispose();
					return;
				}

				setReady(true);
				start();

				cleanup = () => {
					stop();
					observer.disconnect();
					window.removeEventListener("pointermove", onPointerMove);
					window.removeEventListener("scroll", markInteraction);
					document.removeEventListener("pointerleave", onPointerLeave);
					document.removeEventListener("visibilitychange", onVisibility);
					context.dispose();
				};
			} catch {
				gpu?.dispose();
			}
		};

		void (window.requestIdleCallback
			? window.requestIdleCallback(() => void setup(), { timeout: 2000 })
			: setTimeout(() => void setup(), 200));

		return () => {
			cancelled = true;
			cleanup?.();
		};
	}, [mode]);

	return (
		<canvas
			ref={canvasRef}
			className={cn(
				"pointer-events-none absolute inset-0 z-1 h-full w-full transition-opacity duration-[420ms]",
				ready ? "opacity-100" : "opacity-0",
				className,
			)}
		/>
	);
}

const FIBER_WGSL = /* wgsl */ `
struct Globals {
	uResX: f32,
	uResY: f32,
	uPointerX: f32,
	uPointerY: f32,
	uPointerActive: f32,
	uScrollY: f32,
	uDocHeight: f32,
	uMode: f32,
	uTheme: f32,
	uSeed: f32,
	uTime: f32,
	uBands: array<f32, 130>,
};

@group(0) @binding(0) var<uniform> globals: Globals;

@fragment
fn fs_main(@builtin(position) pos: vec4f) -> @location(0) vec4f {
	let uv = vec2f(pos.x / globals.uResX, 1.0 - pos.y / globals.uResY);
	let aspect = globals.uResX / max(globals.uResY, 1.0);
	let tLight = clamp(globals.uTheme, 0.0, 1.0);
	let modeScale = clamp(globals.uMode, 0.25, 1.0);

	let maxScroll = max(globals.uDocHeight - globals.uResY, 1.0);
	let s = clamp(globals.uScrollY / maxScroll, 0.0, 1.0);

	let darkBg = vec3f(0.03529, 0.04314, 0.06275);
	let darkFiberFar = vec3f(0.48627, 0.52549, 0.60784);
	let darkFiberNear = vec3f(0.79608, 0.82745, 0.89020);
	let darkPulse = vec3f(0.93333, 0.94118, 0.96078);
	let darkAccent = vec3f(0.29804, 0.76471, 0.54118);

	let lightBg = vec3f(0.92549, 0.93725, 0.95686);
	let lightFiberFar = vec3f(0.58039, 0.62745, 0.70588);
	let lightFiberNear = vec3f(0.20000, 0.25490, 0.32941);
	let lightPulse = vec3f(0.06667, 0.07843, 0.10980);
	let lightAccent = vec3f(0.07843, 0.42353, 0.20784);

	let fiberFar = mix(darkFiberFar, lightFiberFar, tLight);
	let fiberNear = mix(darkFiberNear, lightFiberNear, tLight);
	let pulseColorBase = mix(darkPulse, lightPulse, tLight);
	let accentColor = mix(darkAccent, lightAccent, tLight);

	let heroZone = (1.0 - smoothstep(0.08, 0.28, s)) * step(0.75, globals.uMode);
	let footerZone = smoothstep(0.80, 0.98, s);
	let leftFadeBase = mix(
		smoothstep(0.26, 0.68, uv.x),
		smoothstep(0.16, 0.52, uv.x),
		heroZone
	);
	let leftFade = mix(leftFadeBase, smoothstep(0.04, 0.20, uv.x), footerZone * 0.65);
	let hoverMask = leftFade;
	let rightFocus = smoothstep(0.28, 0.98, uv.x);
	let verticalMask = smoothstep(0.0, 0.08, uv.y) * (1.0 - smoothstep(0.92, 1.0, uv.y));

	let bandScale = 920.0;
	let stepSize = 0.052;
	let worldTop = (globals.uScrollY * 0.85) / bandScale;
	let viewSpanWorld = globals.uResY / bandScale;
	let baseIndex = floor(worldTop / stepSize) - 2.0;

	let glowCenter = vec2f(0.78, 0.54);
	let gVec = vec2f((uv.x - glowCenter.x) * aspect, uv.y - glowCenter.y);
	let atmo = exp(-dot(gVec, gVec) * 2.2) * (1.0 - tLight) * modeScale;
	let darkBase = darkBg + vec3f(0.018, 0.026, 0.036) * atmo;
	var color = mix(darkBase, lightBg, tLight);

	var darkAccum = vec3f(0.0);
	var lightInk = 0.0;
	var lightInkColor = vec3f(0.0);
	var lightWeightSum = 0.0001;

	const VISIBLE_BANDS = 26;

	for (var i = 0; i < VISIBLE_BANDS; i = i + 1) {
		let k = baseIndex + f32(i);
		let bandBase = i * 5;
		let h1 = globals.uBands[bandBase];
		let h2 = globals.uBands[bandBase + 1];
		let h3 = globals.uBands[bandBase + 2];
		let h4 = globals.uBands[bandBase + 3];

		let layerRoll = globals.uBands[bandBase + 4];
		let layer = select(select(0.0, 0.5, layerRoll < 0.72), 1.0, layerRoll < 0.36);

		let yBaseWorld = (k + fract(globals.uSeed * 0.37)) * stepSize + (h1 - 0.5) * 0.036;

		let freq1 = mix(2.2, 4.1, h1);
		let freq2 = mix(4.8, 7.6, h2);
		let phase = h3 * 6.2831853;
		let amp1 = mix(0.016, 0.034, layer) * (0.65 + 0.65 * h2);
		let amp2 = mix(0.005, 0.013, layer) * (0.55 + 0.70 * h4);
		let waveSpeed1 = mix(0.08, 0.17, h1) * (0.7 + 0.5 * layer);
		let waveSpeed2 = mix(0.11, 0.24, h3) * (0.6 + 0.6 * layer);

		let waveEnvelope = 0.32 + 0.68 * rightFocus;
		let wave =
			sin(uv.x * freq1 + phase + globals.uTime * waveSpeed1) * amp1 +
			sin(uv.x * freq2 - phase * 1.35 + globals.uTime * waveSpeed2) * amp2;

		let yCurveWorld = yBaseWorld + wave * waveEnvelope;
		let yCurveScreen = 1.0 - ((yCurveWorld - worldTop) / max(viewSpanWorld, 0.001));

		let curveToPtr = vec2f((uv.x - globals.uPointerX) * aspect, yCurveScreen - globals.uPointerY);
		let distSq = dot(curveToPtr, curveToPtr);
		let radialFalloff = exp(-distSq * 9.5) * globals.uPointerActive * hoverMask;
		let smoothSign = curveToPtr.y / sqrt(curveToPtr.y * curveToPtr.y + 0.0045);
		let deflect = smoothSign * radialFalloff * mix(0.012, 0.028, layer);
		let yFinalScreen = yCurveScreen + deflect;

		let d = abs(uv.y - yFinalScreen);

		// Far bands contribute nothing perceptible; skip all their pulse,
		// sync and glow math. Neighbouring pixels usually agree, so the
		// branch stays coherent within a warp.
		if (d > 0.035) {
			continue;
		}

		let coreWidth = mix(0.00058, 0.00128, layer);
		let core = 1.0 - smoothstep(coreWidth * 0.3, coreWidth * 2.4, d);
		let halo = exp(-d * mix(250.0, 135.0, layer)) * mix(0.06, 0.14, layer);

		let baseTone = mix(fiberFar, fiberNear, layer);
		let baseAlpha = mix(0.14, 0.30, layer) * (0.78 + 0.32 * h4);

		let isGreen = step(0.75, h4);
		let pulseSpeed = mix(0.045, 0.115, h2) * (0.75 + 0.55 * layer);
		let pulseScale = mix(0.55, 0.92, h1);
		let pPhase = fract(uv.x * pulseScale - globals.uTime * pulseSpeed + h3);

		let tail = smoothstep(0.0, 0.11, pPhase) * (1.0 - smoothstep(0.11, 0.18, pPhase));
		let head = exp(-abs(pPhase - 0.11) * 165.0);
		let packet = clamp(tail * 0.65 + head * 1.1, 0.0, 1.35);

		let pCol = mix(pulseColorBase, accentColor, isGreen);
		let pulseStrength = mix(0.32, 0.72, layer) * select(0.85, 1.15, isGreen > 0.5);
		let pulseShape = core * 1.1 + exp(-d * mix(180.0, 95.0, layer)) * 0.45;

		let syncX = mix(0.56, 0.92, h2);
		let dSync = length(vec2f((uv.x - syncX) * aspect, uv.y - yFinalScreen));
		let syncDot = (1.0 - smoothstep(0.0012, 0.0045, dSync)) * step(0.52, h3);

		let pGlowEnv = exp(-distSq * 18.0) * globals.uPointerActive * hoverMask;

		let dLine = baseTone * (core * baseAlpha + halo * baseAlpha * 1.35);
		let dPacket = pCol * packet * pulseShape * pulseStrength;
		let dSyncCol = pCol * syncDot * mix(0.18, 0.42, layer);
		let dPointer = accentColor * (core + halo * 0.8) * pGlowEnv * mix(0.16, 0.36, layer);
		darkAccum += dLine + dPacket + dSyncCol + dPointer;

		let lLineA = (core * baseAlpha * 1.15 + halo * baseAlpha * 0.65);
		let lPacketA = clamp(packet * pulseShape * pulseStrength * 0.85, 0.0, 0.85);
		let lSyncA = syncDot * mix(0.24, 0.52, layer);
		let lPointerA = (core + halo * 0.55) * pGlowEnv * mix(0.18, 0.42, layer);

		let fiberTotalA = clamp(lLineA + lPacketA + lSyncA + lPointerA, 0.0, 1.0);
		let fiberTint = baseTone * lLineA + pCol * (lPacketA + lSyncA) + accentColor * lPointerA;
		lightInk = max(lightInk, fiberTotalA);
		lightInkColor += fiberTint;
		lightWeightSum += fiberTotalA;
	}

	let scrollAtten = mix(1.0, 0.58, smoothstep(0.10, 0.30, s));
	let masterMask = leftFade * verticalMask * modeScale * scrollAtten;

	let darkFinal = color + darkAccum * masterMask;

	let avgLightTint = lightInkColor / lightWeightSum;
	let lightAlpha = clamp(lightInk * masterMask * 0.78, 0.0, 0.66);
	let lightFinal = mix(lightBg, avgLightTint, lightAlpha);

	let finalColor = mix(darkFinal, lightFinal, tLight);
	return vec4f(clamp(finalColor, vec3f(0.0), vec3f(1.0)), 1.0);
}
`;
