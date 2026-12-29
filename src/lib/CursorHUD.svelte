<script lang="ts">
	import { onMount } from 'svelte';

	/*
	 * Clean cursor follower: one thin rose ring that eases after the pointer
 * and breathes slowly. On the home page (html.scope-on) it becomes a red
 * sniper crosshair that turns 45 degrees and grows over anything clickable.
	 * Grows and turns accent-red over anything clickable,
	 * tightens on press, hides on touch screens.
	 */
	let ring: HTMLDivElement;

	onMount(() => {
		if (!window.matchMedia('(pointer: fine)').matches) return;

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const ease = reduced ? 1 : 0.2;

		let tx = -100;
		let ty = -100;
		let x = tx;
		let y = ty;
		let raf = 0;

		const interactive = 'a, button, [role="button"], input, textarea, select, label';

		function onMove(e: PointerEvent) {
			tx = e.clientX;
			ty = e.clientY;
			ring.classList.add('visible');

			const target = e.target as Element | null;
			ring.classList.toggle('active', !!target?.closest?.(interactive));

			if (!raf) raf = requestAnimationFrame(tick);
		}

		function tick() {
			x += (tx - x) * ease;
			y += (ty - y) * ease;
			ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;

			if (Math.abs(tx - x) > 0.1 || Math.abs(ty - y) > 0.1) {
				raf = requestAnimationFrame(tick);
			} else {
				raf = 0;
			}
		}

		const onDown = () => ring.classList.add('pressed');
		const onUp = () => ring.classList.remove('pressed');
		const onLeave = () => ring.classList.remove('visible');

		window.addEventListener('pointermove', onMove, { passive: true });
		window.addEventListener('pointerdown', onDown);
		window.addEventListener('pointerup', onUp);
		document.documentElement.addEventListener('pointerleave', onLeave);

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerdown', onDown);
			window.removeEventListener('pointerup', onUp);
			document.documentElement.removeEventListener('pointerleave', onLeave);
		};
	});
</script>

<div
	class="cursor"
	bind:this={ring}
	aria-hidden="true"
>
	<span class="breathe"><span class="ring"></span></span>

	<svg
		class="xhair"
		viewBox="-40 -40 80 80"
		width="80"
		height="80"
	>
		<circle
			r="26"
			class="thick"
		/>
		<circle
			r="19"
			class="thin"
		/>
		<!-- posts: thick, crossing both rings -->
		<path
			class="thick"
			d="M -36 0 H -14 M 14 0 H 36 M 0 -36 V -14 M 0 14 V 36"
		/>
		<!-- hairlines into the centre -->
		<path
			class="thin"
			d="M -14 0 H -2.5 M 2.5 0 H 14 M 0 -14 V -2.5 M 0 2.5 V 14"
		/>
		<!-- small range dashes near the centre -->
		<path
			class="dash"
			d="M -10 0 H -5.5 M 5.5 0 H 10 M 0 -9 V -4.5 M 0 4.5 V 9"
		/>
	</svg>
</div>

<style>
	.cursor {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 20000;

		pointer-events: none;

		opacity: 0;
		transition: opacity 250ms ease;

		will-change: transform;
	}

	.cursor:global(.visible) {
		opacity: 1;
	}

	/* slow breathing, kept on a wrapper so it doesn't fight the hover/press scale */
	.breathe {
		position: absolute;
		left: 0;
		top: 0;

		animation: breathe 3s ease-in-out infinite;
	}

	@keyframes breathe {
		0%,
		100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.08);
		}
	}

	.ring {
		position: absolute;
		left: 0;
		top: 0;

		width: 30px;
		height: 30px;

		border: 1px solid color-mix(in srgb, var(--petal-rouge, #ff6fa3) 85%, transparent);
		border-radius: 50%;

		transform: translate(-50%, -50%) scale(1);

		transition:
			transform 300ms cubic-bezier(0.22, 1, 0.36, 1),
			border-color 250ms ease,
			background 250ms ease;
	}

	.cursor:global(.active) .ring {
		transform: translate(-50%, -50%) scale(1.5);
		border-color: var(--petal-rouge);
		background: rgba(255, 31, 68, 0.08);
	}

	.cursor:global(.pressed) .ring {
		transform: translate(-50%, -50%) scale(0.8);
	}

	/* ---------- home page: red sniper crosshair ---------- */

	.xhair {
		position: absolute;
		left: -40px;
		top: -40px;

		overflow: visible;
		fill: none;
		stroke: var(--signal, #ff1f44);
		filter: drop-shadow(0 0 3px rgba(255, 31, 68, 0.55));

		opacity: 0;
		transform: scale(0.6);
		transition:
			opacity 220ms ease,
			transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.xhair .thick {
		stroke-width: 2.4;
	}

	.xhair .thin {
		stroke-width: 0.8;
	}

	.xhair .dash {
		stroke-width: 2.2;
	}

	:global(html.scope-on) .xhair {
		opacity: 1;
		transform: scale(1);
	}

	:global(html.scope-on) .breathe {
		opacity: 0;
	}

	.breathe {
		transition: opacity 220ms ease;
	}

	:global(html.scope-on) .cursor:global(.active) .xhair {
		transform: rotate(45deg) scale(1.12);
	}

	:global(html.scope-on) .cursor:global(.pressed) .xhair {
		transform: scale(0.88);
	}

	@media (prefers-reduced-motion: reduce) {
		.breathe {
			animation: none;
		}
	}

	@media (pointer: coarse) {
		.cursor {
			display: none;
		}
	}
</style>
