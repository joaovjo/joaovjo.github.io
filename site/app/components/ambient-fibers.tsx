/**
 * Static fallback backdrop: the original ambient fiber illustration.
 * It stays visible whenever WebGPU is unavailable or motion is reduced.
 */
export function AmbientFibersSvg({ subtle }: { subtle?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 1600 900"
			preserveAspectRatio="xMaxYMid slice"
			xmlns="http://www.w3.org/2000/svg"
			className={
				subtle
					? "absolute inset-0 z-0 h-full w-full select-none pointer-events-none opacity-45"
					: "absolute inset-0 z-0 h-full w-full select-none pointer-events-none"
			}
		>
			<g
				fill="none"
				stroke="var(--fiber-svg-stroke)"
				strokeWidth="1"
				opacity="0.55"
			>
				<path d="M 320 205 C 620 185, 860 250, 1180 198 C 1340 172, 1480 218, 1620 204" />
				<path d="M 300 265 C 640 288, 920 220, 1220 268 C 1380 294, 1500 248, 1620 262" />
				<path d="M 340 345 C 610 318, 880 390, 1160 338 C 1340 306, 1490 362, 1620 342" />
				<path d="M 310 420 C 620 456, 910 388, 1200 434 C 1370 462, 1495 408, 1620 422" />
				<path d="M 330 500 C 650 472, 920 538, 1210 492 C 1380 466, 1500 518, 1620 496" />
				<path d="M 350 578 C 640 606, 900 544, 1190 584 C 1360 608, 1490 562, 1620 576" />
			</g>
			<g fill="none" stroke="var(--fiber-svg-stroke)" strokeWidth="1.25">
				<path d="M 420 232 C 700 206, 960 278, 1240 224 C 1390 196, 1500 242, 1620 226" />
				<path d="M 400 308 C 690 334, 940 264, 1230 312 C 1380 338, 1495 292, 1620 306" />
				<path d="M 430 382 C 710 352, 960 422, 1250 374 C 1400 348, 1505 398, 1620 380" />
				<path d="M 410 460 C 700 492, 950 422, 1240 468 C 1390 494, 1500 444, 1620 458" />
				<path d="M 440 536 C 720 510, 970 576, 1260 530 C 1405 506, 1510 554, 1620 534" />
			</g>
			<g
				fill="none"
				stroke="var(--color-accent)"
				strokeWidth="2"
				strokeLinecap="round"
				opacity="0.72"
			>
				<path d="M 940 262 C 1030 240, 1110 232, 1200 230" />
				<path d="M 1110 398 C 1185 384, 1260 372, 1345 368" />
				<path d="M 1020 454 C 1105 446, 1185 458, 1275 472" />
			</g>
			<g fill="var(--color-accent)">
				<circle cx="1118" cy="240" r="2.5" opacity="0.82" />
				<circle cx="1272" cy="372" r="2.5" opacity="0.76" />
				<circle cx="1182" cy="456" r="2" opacity="0.68" />
			</g>
		</svg>
	);
}
