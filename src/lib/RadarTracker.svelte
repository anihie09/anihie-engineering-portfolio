<script lang="ts">
	/*
	 * Decorative radar for the home page's lower-left corner.
	 * White line work: grid, range rings, axes and diagonals, a tick ring
	 * that slowly counter-rotates, a sweep with a fading trail, and blips
	 * that flash as the sweep passes over them. Purely visual.
	 */
	const PERIOD = 4; // seconds per sweep

	// blips: angle clockwise from 12 o'clock (deg) and distance from centre
	const blips = [
		{ a: 58, r: 52 },
		{ a: 205, r: 70 },
		{ a: 290, r: 28 },
		{ a: 330, r: 76 }
	].map((b) => {
		const rad = ((b.a - 90) * Math.PI) / 180;
		return {
			x: Math.cos(rad) * b.r,
			y: Math.sin(rad) * b.r,
			delay: (b.a / 360) * PERIOD - PERIOD
		};
	});

	const grid = [-80, -60, -40, -20, 0, 20, 40, 60, 80];

	const ticks = Array.from({ length: 72 }, (_, i) => {
		const rad = (i * 5 * Math.PI) / 180;
		const long = i % 6 === 0;
		const r0 = 93;
		const r1 = long ? 99 : 96;
		return {
			x1: Math.cos(rad) * r0,
			y1: Math.sin(rad) * r0,
			x2: Math.cos(rad) * r1,
			y2: Math.sin(rad) * r1
		};
	});
</script>

<div
	class="radar"
	aria-hidden="true"
	style="--period: {PERIOD}s"
>
	<div class="scope">
		<div class="sweep"></div>

		<svg viewBox="-100 -100 200 200">
			<defs>
				<clipPath id="radar-clip">
					<circle r="88" />
				</clipPath>
			</defs>

			<g
				class="grid"
				clip-path="url(#radar-clip)"
			>
				{#each grid as g (g)}
					<line
						x1={g}
						y1="-100"
						x2={g}
						y2="100"
					/>
					<line
						x1="-100"
						y1={g}
						x2="100"
						y2={g}
					/>
				{/each}
			</g>

			<g class="lines">
				<circle r="90" />
				<circle
					r="87"
					class="faint"
				/>
				<circle r="58" />
				<circle r="29" />
				<line
					x1="-87"
					y1="0"
					x2="87"
					y2="0"
				/>
				<line
					x1="0"
					y1="-87"
					x2="0"
					y2="87"
				/>
				<line
					x1="-61.5"
					y1="-61.5"
					x2="61.5"
					y2="61.5"
				/>
				<line
					x1="-61.5"
					y1="61.5"
					x2="61.5"
					y2="-61.5"
				/>
			</g>

			<g class="ticks">
				{#each ticks as t, i (i)}
					<line
						x1={t.x1}
						y1={t.y1}
						x2={t.x2}
						y2={t.y2}
					/>
				{/each}
			</g>

			{#each blips as b, i (i)}
				<circle
					class="blip"
					cx={b.x}
					cy={b.y}
					r="2.6"
					style="animation-delay: {b.delay}s"
				/>
			{/each}
		</svg>
	</div>

	<div class="label">
		<span>DESIGNATION : ANIHIE</span>
		<span>LOCATION : LOS ANGELES</span>
	</div>
</div>

<style>
	.radar {
		display: flex;
		align-items: flex-end;
		gap: 12px;

		pointer-events: none;
	}

	.scope {
		position: relative;
		flex: none;

		width: 148px;
		height: 148px;
	}

	svg {
		position: absolute;
		inset: 0;

		width: 100%;
		height: 100%;
		overflow: visible;

		fill: none;
		stroke: rgba(255, 255, 255, 0.78);
		filter: drop-shadow(0 0 2px rgba(255, 255, 255, 0.35));
	}

	.grid line {
		stroke: rgba(255, 255, 255, 0.12);
		stroke-width: 0.6;
	}

	.lines {
		stroke-width: 0.9;
	}

	.lines .faint {
		stroke: rgba(255, 255, 255, 0.4);
	}

	.ticks {
		stroke-width: 0.9;
		transform-origin: 0 0;
		animation: turn 40s linear infinite reverse;
	}

	/* sweep: a conic wedge with a fading trail, clipped to the scope */
	.sweep {
		position: absolute;
		inset: 6%;

		border-radius: 50%;
		background: conic-gradient(
			from 0deg,
			rgba(255, 255, 255, 0) 0deg,
			rgba(255, 255, 255, 0) 290deg,
			rgba(255, 255, 255, 0.1) 330deg,
			rgba(255, 255, 255, 0.42) 359deg,
			rgba(255, 255, 255, 0) 360deg
		);
		animation: turn var(--period) linear infinite;
	}

	/* leading edge of the sweep */
	.sweep::after {
		content: '';

		position: absolute;
		left: 50%;
		top: 0;

		width: 1px;
		height: 50%;

		background: linear-gradient(to top, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.2));
		transform: translateX(-50%);
	}

	.blip {
		fill: #fff;
		stroke: none;
		filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.9));
		opacity: 0;

		animation: blip var(--period) linear infinite;
	}

	.label {
		display: flex;
		flex-direction: column;
		gap: 3px;

		padding-bottom: 6px;

		font-family: var(--font-mono, monospace);
		font-size: 8px;
		letter-spacing: 0.2em;
		white-space: nowrap;
		color: rgba(255, 255, 255, 0.6);
	}

	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes blip {
		0% {
			opacity: 1;
		}
		55% {
			opacity: 0.12;
		}
		100% {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sweep,
		.ticks {
			animation: none;
		}

		.blip {
			animation: none;
			opacity: 0.6;
		}
	}
</style>
