import { useEffect, useState } from "react";
import type { AmbientBackdrop as AmbientBackdropType } from "../hero/ambient-backdrop.tsx";
import { AmbientFibersSvg } from "./ambient-fibers.tsx";

type BackdropComponent = typeof AmbientBackdropType;

/**
 * Fixed, pointer-transparent backdrop shared by every page: static SVG fibers
 * underneath, the WebGPU shader on top when it can run.
 *
 * The shader module is imported after hydration so WebGPU never sits in the
 * critical path, and nothing is rendered on the server for it.
 */
export function AmbientStage({ mode }: { mode: "hero" | "subtle" }) {
	const [Backdrop, setBackdrop] = useState<BackdropComponent | null>(null);

	useEffect(() => {
		let cancelled = false;
		void import("../hero/ambient-backdrop.tsx").then((module) => {
			if (!cancelled) setBackdrop(() => module.AmbientBackdrop);
		});
		return () => {
			cancelled = true;
		};
	}, []);

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none fixed inset-0 z-0 h-full w-full overflow-hidden"
		>
			<AmbientFibersSvg subtle={mode === "subtle"} />
			{Backdrop ? <Backdrop mode={mode} /> : null}
		</div>
	);
}
