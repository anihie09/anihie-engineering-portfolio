<script lang="ts">
	import { onMount } from 'svelte';

	/*
	 * Home background: the photo, plus a "flare cross" scope that follows the mouse.
	 *
	 * Long lilac (horizontal) and rose (vertical) hairlines that fade out at
	 * the ends, a crimson centre dot, and a gap in the middle where the
	 * global cursor ring (CursorHUD) sits and breathes.
	 * It eases after the cursor and stays on it while the mouse is on the page,
	 * hides while a panel is open, and is off on touch screens.
	 */
	let {
		src,
		paused = false
	}: {
		src: string;
		paused?: boolean;
	} = $props();

	let root: HTMLDivElement;
	let scope: HTMLDivElement;
	let wakeScope: (() => void) | null = null;

	onMount(() => {
		if (!window.matchMedia('(pointer: fine)').matches) return;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		let tx = 0;
		let ty = 0;
		let x = 0;
		let y = 0;
		let vis = 0;
		let inside = false;
		let started = false;
		let raf = 0;
		let prevT = 0;

		function frame(now: number) {
			const dt = Math.max(0, Math.min(now - prevT, 50));
			prevT = now;

			const k = reduced ? 1 : 1 - Math.exp(-dt / 72); // same lag as the cursor ring
			x += (tx - x) * k;
			y += (ty - y) * k;

			const show = inside && !paused;
			vis += ((show ? 1 : 0) - vis) * (reduced ? 1 : 1 - Math.exp(-dt / (show ? 110 : 240)));

			scope.style.transform = `translate3d(${x}px, ${y}px, 0)`;
			scope.style.opacity = vis.toFixed(3);

			const moving = Math.abs(tx - x) > 0.2 || Math.abs(ty - y) > 0.2;
			const fading = Math.abs((show ? 1 : 0) - vis) > 0.003;
			if (moving || fading) {
				raf = requestAnimationFrame(frame);
			} else {
				vis = show ? 1 : 0;
				scope.style.opacity = String(vis);
				raf = 0; // at rest: stays on the cursor, no work per frame
			}
		}

		function wake() {
			if (!raf) {
				prevT = performance.now();
				raf = requestAnimationFrame(frame);
			}
		}
		wakeScope = wake;

		function onMove(e: PointerEvent) {
			const rect = root.getBoundingClientRect();
			tx = e.clientX - rect.left;
			ty = e.clientY - rect.top;
			if (!started) {
				x = tx;
				y = ty;
				started = true;
			}
			inside = true;
			wake();
		}

		function onLeave() {
			inside = false;
			wake();
		}

		window.addEventListener('pointermove', onMove, { passive: true });
		document.documentElement.addEventListener('pointerleave', onLeave);

		return () => {
			window.removeEventListener('pointermove', onMove);
			document.documentElement.removeEventListener('pointerleave', onLeave);
			cancelAnimationFrame(raf);
			wakeScope = null;
		};
	});

	// fade the scope out when a panel opens (and allow it back when it closes)
	$effect(() => {
		void paused;
		wakeScope?.();
	});
</script>

<div
	class="motion-bg"
	aria-hidden="true"
	bind:this={root}
>
	<img
		{src}
		alt=""
	/>
	<div class="vignette"></div>

	<div
		class="scope"
		bind:this={scope}
	>
		<svg
			viewBox="-90 -60 180 120"
			width="180"
			height="120"
		>
			<defs>
				<linearGradient
					id="flare-h"
					x1="-88"
					x2="88"
					y1="0"
					y2="0"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0" stop-color="#e5cfe0" stop-opacity="0" />
					<stop offset="0.5" stop-color="#e5cfe0" stop-opacity="0.95" />
					<stop offset="1" stop-color="#e5cfe0" stop-opacity="0" />
				</linearGradient>
				<linearGradient
					id="flare-v"
					x1="0"
					x2="0"
					y1="-56"
					y2="56"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0" stop-color="#d97a9c" stop-opacity="0" />
					<stop offset="0.5" stop-color="#d97a9c" stop-opacity="0.95" />
					<stop offset="1" stop-color="#d97a9c" stop-opacity="0" />
				</linearGradient>
			</defs>

			<!-- long flare lines that fade out; gap in the middle for the cursor ring -->
			<rect x="-88" y="-0.5" width="70" height="1" fill="url(#flare-h)" />
			<rect x="18" y="-0.5" width="70" height="1" fill="url(#flare-h)" />
			<rect x="-0.5" y="-56" width="1" height="38" fill="url(#flare-v)" />
			<rect x="-0.5" y="18" width="1" height="38" fill="url(#flare-v)" />

			<circle
				class="dot"
				r="1.5"
			/>
		</svg>

	</div>
</div>

<style>
	.motion-bg {
		position: absolute;
		inset: 0;
		overflow: hidden;

		background: #141117;
	}

	img {
		position: absolute;
		inset: 0;

		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.vignette {
		position: absolute;
		inset: 0;

		background: radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0, 0, 0, 0.55) 100%);
		pointer-events: none;
	}

	/* ---------- scope ---------- */

	.scope {
		position: absolute;
		left: 0;
		top: 0;

		width: 0;
		height: 0;

		opacity: 0;
		pointer-events: none;
		will-change: transform, opacity;
	}

	.scope svg {
		position: absolute;
		left: -90px;
		top: -60px;

		overflow: visible;
		filter: drop-shadow(0 0 1.5px rgba(10, 8, 12, 0.6)); /* stays visible on bright parts of the photo */
	}

	.dot {
		fill: var(--strawberry, #c8203a);
	}

	@media (pointer: coarse) {
		.scope {
			display: none;
		}
	}
</style>
