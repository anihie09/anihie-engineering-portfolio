<script lang="ts">
	import { onMount } from 'svelte';
	import {
		onNavigate,
		afterNavigate
	} from '$app/navigation';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';

	import CursorHUD from '$lib/CursorHUD.svelte';
	import LoadingScreen from '$lib/LoadingScreen.svelte';
	import CyberFrame from '$lib/CyberFrame.svelte';
	import Signature from '$lib/Signature.svelte';

	let { children }: { children: Snippet } = $props();

	// the archive has its own loading screen, so it skips the regular one
	const isArchive = (path: string) => path === '/archive' || path.startsWith('/archive/');

	let booting = $state(!isArchive(page.url.pathname));
	let bootExiting = $state(false);

	let transitioning = $state(false);
	let transitionLeaving = $state(false);

	let pendingPageTransition = false;

	/* =====================================================
	   INITIAL BOOT
	   ===================================================== */

	onMount(() => {
		if (!booting) return;

		// the frame and home screen hold their entrance until the fire burns through
		document.documentElement.classList.add('booting');

		const timer = window.setTimeout(() => {
			bootExiting = true;
			window.setTimeout(() => document.documentElement.classList.remove('booting'), 380);

			window.setTimeout(() => {
				booting = false;
				bootExiting = false;
			}, 1500);
		}, 3000);

		return () => {
			window.clearTimeout(timer);
			document.documentElement.classList.remove('booting');
		};
	});

	/* =====================================================
	   PAGE TRANSITION
	   ===================================================== */

	onNavigate((navigation) => {
		if (!navigation.from) {
			return;
		}

		// going to the archive: it plays its own loading screen
		if (navigation.to && isArchive(navigation.to.url.pathname)) {
			return;
		}

		pendingPageTransition = true;
		transitioning = true;
		transitionLeaving = false;

		// wait until the loading screen has fully glitched in
		return new Promise<void>((resolve) => {
			window.setTimeout(resolve, 750);
		});
	});

	afterNavigate(() => {
		if (!pendingPageTransition) {
			return;
		}

		pendingPageTransition = false;

		window.setTimeout(() => {
			transitionLeaving = true;

			window.setTimeout(() => {
				transitioning = false;
				transitionLeaving = false;
			}, 1500);
		}, 1000);
	});
</script>

<svelte:head>
	<meta
		name="theme-color"
		content="#141117"
	/>
</svelte:head>

<div class="site">

	<!-- =================================================
	     GLOBAL CURSOR
	     ================================================= -->

	<CursorHUD />

	<!-- =================================================
	     GLOBAL HOME BUTTON
	     ================================================= -->

	<a
		class="home-button"
		href="/"
		aria-label="Home"
		title="Home"
	>
		<Signature />
	</a>

	<!-- =================================================
	     PAGE CONTENT
	     ================================================= -->

	{@render children()}

	<!-- =================================================
	     GLOBAL CYBER FRAME
	     ================================================= -->

	<CyberFrame />

	<!-- =================================================
	     LOADING SCREEN (boot + page transitions)
	     ================================================= -->

	{#if booting || transitioning}
		<LoadingScreen
			instant={booting}
			leaving={bootExiting || transitionLeaving}
		/>
	{/if}
</div>

<style>
	/* =====================================================
	   COLORS / RESET
	   ===================================================== */

	:global(:root) {
		--font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;
		--font-display: 'Chakra Petch', 'JetBrains Mono', system-ui, sans-serif;
		--font-body: 'Chakra Petch', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif; /* body text in the HUD face */

		/* theme: clean cyber white; red is only a tiny signal colour */
		--accent: #efe2ec;
		--accent-bright: #ffffff;
		--accent-soft: rgba(239, 226, 236, 0.45);
		--accent-glow: rgba(229, 207, 224, 0.55);
		--signal: #c8203a;

		/* accent palette, from the spotlight stage reference */
		--ember: #8a1a2b;        /* oxblood */
		--strawberry: #c8203a;   /* stage crimson */
		--petal-rouge: #d97a9c;  /* spotlight rose */
		--rose-punch: #8e5a9a;   /* violet shadow */
		--vintage-berry: #5a1f26;
		--vintage-grape: #1d1520;
		--blush: #efe2ec;        /* lilac pearl */
		--accent-grad: linear-gradient(90deg, #8a1a2b 0%, #c8203a 32%, #d97a9c 68%, #e5cfe0 100%);

		--lilac: #e5cfe0;        /* spotlight core */
		--mauve: #a58fa7;
		--chrome: #d9d6dc;       /* silver hardware */
		--gunmetal: #26232b;
		--void: #141117;

		/* accented text: spotlight rose */
		--hot-red: #e48aa9;
		--hot-red-glow: rgba(228, 138, 169, 0.55);

		--hud-pink: #ebdfe8;
		--hud-pink-soft: rgba(235, 223, 232, 0.55);
		--hud-pink-faint: rgba(235, 223, 232, 0.2);
	}

	:global(html),
	:global(body) {
		margin: 0;
		padding: 0;
		min-width: 100%;
		min-height: 100%;
		background: #141117;
		color: #fff;

		font-family: var(--font-mono);
	}

	:global(*) {
		box-sizing: border-box;
	}

	.site {
		position: relative;
		width: 100%;
		min-height: 100vh;
		background: #141117;
	}

	/* =====================================================
	   HOME BUTTON (ANI logotype, see $lib/Signature.svelte)
	   ===================================================== */

	.home-button {
		position: fixed;

		/* inside the frame's corner bracket, below the top circuit line */
		left: 52px;
		top: 46px;

		z-index: 1000;

		width: clamp(170px, 15vw, 230px);
		aspect-ratio: 340 / 150;

		display: block;

		color: inherit;
		text-decoration: none;
		pointer-events: auto;

		outline: none;
	}

	/* =====================================================
	   RESPONSIVE
	   ===================================================== */

	@media (max-width: 900px) {
		.home-button {
			left: 48px;
			top: 44px;
			width: 160px;
		}
	}

	@media (max-width: 650px) {
		.home-button {
			left: 30px;
			top: 30px;
			width: 124px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
	}
</style>
