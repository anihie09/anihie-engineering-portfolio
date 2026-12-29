<script lang="ts">
	import { onMount } from 'svelte';
	import Signature from '$lib/Signature.svelte';

	/*
	 * SIGNAL BOOT loading screen, in the K/DA FIRESTARTER palette
	 * (spotlight rose / crimson / pink on near-black).
	 * 1. boot     - a terminal boot log types out beside a live hex dump, an oscilloscope
	 *               hunting for signal and a memory map that fills with progress;
	 *               random one-frame glitch bursts tear the screen
	 * 2. lock     - the signal locks, the panels dim and the logo glitches in and settles
	 * 3. glitch   - on `leaving` the screen tears apart in horizontal bands (with colour
	 *               split and displaced bars) to reveal the page, which jolts into place
	 * - instant: first boot (full log); otherwise a short version for page changes
	 * Timing must match +layout.svelte (exit starts at 3000ms on boot, unmounts 1500ms later).
	 * With reduced motion it falls back to a plain fade.
	 */
	let {
		leaving = false,
		instant = false
	}: { leaving?: boolean; instant?: boolean } = $props();

	const BOOT_LOG: [string, string, string][] = [
		// [status, text, tone]
		['', 'ANLE-BIOS v2.6  (c) 2026 AN LE  //  USC VITERBI', 'dim'],
		['', 'cpu ......... robotics/materials/aerospace  x4', 'dim'],
		['', 'memory test . 65536K  OK', 'dim'],
		['OK', 'mounting /archive/projects', 'pink'],
		['OK', 'nemesis.v2 ............. combat robotics', 'pink'],
		['OK', 'odonata.enviroscout .... survey drone', 'pink'],
		['OK', 'manta.rov .............. underwater robot', 'pink'],
		['OK', 'openarm.casing ......... deepaware ai', 'pink'],
		['OK', 'ev.battery.jig', 'pink'],
		['..', 'loading shaders  firestarter.glsl', 'orange'],
		['WARN', 'signal unstable, retrying', 'orange'],
		['OK', 'signal locked  ch.08', 'pink'],
		['>>', 'boot portfolio --hot', 'pale']
	];
	const ROUTE_LOG: [string, string, string][] = [
		['..', 'route change requested', 'dim'],
		['OK', 'unmounting view', 'pink'],
		['WARN', 'signal unstable, retrying', 'orange'],
		['OK', 'signal locked', 'pink'],
		['>>', 'render --hot', 'pale']
	];
	const LOG = $derived(instant ? BOOT_LOG : ROUTE_LOG);

	let progress = $state(0);
	let lines = $state(0);
	let typed = $state(0); // characters of the newest line
	let locked = $state(false);
	let logoIn = $state(false);
	let burst = $state(false);
	let hex = $state<string[]>([]);
	let stamp = $state<string[]>([]);

	let root: HTMLDivElement | undefined = $state();
	let inner: HTMLDivElement | undefined = $state();
	let scope: HTMLCanvasElement | undefined = $state();
	let noise: HTMLCanvasElement | undefined = $state();
	let tear: HTMLCanvasElement | undefined = $state();

	let exitStart = -1;
	let reduced = false;

	const pad = (n: number, l = 3) => String(n).padStart(l, '0');
	const stage = $derived(
		progress >= 100 ? 'READY' : locked ? 'SIGNAL LOCKED' : progress > 45 ? 'LOADING SHADERS' : 'MOUNTING ARCHIVE'
	);
	const blocks = 36;

	$effect(() => {
		if (leaving && exitStart < 0) {
			exitStart = performance.now();
			if (!reduced) {
				const html = document.documentElement;
				html.classList.add('glitch-in');
				window.setTimeout(() => html.classList.remove('glitch-in'), 900);
			}
		}
	});

	function hexRow(addr: number) {
		let s = '';
		for (let k = 0; k < 8; k++) s += Math.floor(Math.random() * 256).toString(16).padStart(2, '0') + ' ';
		return '0x' + addr.toString(16).padStart(5, '0') + '  ' + s.trim();
	}

	/* the screen torn into horizontal bands; bands vanish one by one to reveal the page */
	function bandClip(bands: { y0: number; y1: number; gone: number }[], u: number) {
		const pts: string[] = [];
		for (const b of bands) {
			if (u >= b.gone) continue;
			pts.push(`0% ${b.y0}%`, `100% ${b.y0}%`, `100% ${b.y1}%`, `0% ${b.y1}%`);
		}
		if (!pts.length) return 'inset(50% 50% 50% 50%)';
		pts.push(pts[0]);
		return `polygon(${pts.join(', ')})`;
	}

	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const born = performance.now();
		const duration = instant ? 2600 : 1400;
		const lockAt = 0.62;
		let raf = 0;
		let nextBurst = born + 500;
		let burstUntil = 0;
		let lastHex = 0;
		let addr = 0x1a000;

		// bands for the exit tear
		const bands: { y0: number; y1: number; gone: number; dx: number }[] = [];
		let y = 0;
		while (y < 100) {
			const h = Math.min(100 - y, 1.5 + Math.random() * 7);
			bands.push({ y0: y, y1: y + h, gone: 0.15 + Math.random() * 0.6, dx: (Math.random() - 0.5) * 2 });
			y += h;
		}

		hex = Array.from({ length: 12 }, () => hexRow((addr += 16)));

		const sctx = scope?.getContext('2d') ?? null;
		const nctx = noise?.getContext('2d') ?? null;
		const tctx = tear?.getContext('2d') ?? null;
		const nimg = nctx ? nctx.createImageData(160, 100) : null;

		const resize = () => {
			if (tear) {
				tear.width = window.innerWidth;
				tear.height = window.innerHeight;
			}
			if (scope) {
				const r = scope.getBoundingClientRect();
				scope.width = Math.max(2, Math.round(r.width * (window.devicePixelRatio || 1)));
				scope.height = Math.max(2, Math.round(r.height * (window.devicePixelRatio || 1)));
			}
		};
		resize();
		window.addEventListener('resize', resize);

		function drawScope(t: number, lock: number) {
			if (!sctx || !scope) return;
			const w = scope.width,
				h = scope.height;
			sctx.clearRect(0, 0, w, h);
			sctx.strokeStyle = 'rgba(217, 122, 156, 0.14)';
			sctx.lineWidth = 1;
			for (let k = 1; k < 8; k++) {
				sctx.beginPath();
				sctx.moveTo((k * w) / 8, 0);
				sctx.lineTo((k * w) / 8, h);
				sctx.stroke();
			}
			for (let k = 1; k < 4; k++) {
				sctx.beginPath();
				sctx.moveTo(0, (k * h) / 4);
				sctx.lineTo(w, (k * h) / 4);
				sctx.stroke();
			}
			// noisy hunting signal that settles into a clean wave on lock
			sctx.beginPath();
			for (let x = 0; x <= w; x += 2) {
				const u = x / w;
				const clean = Math.sin(u * 14 + t * 6) * 0.55 + Math.sin(u * 31 - t * 9) * 0.12;
				const dirty = (Math.random() - 0.5) * 1.6 + Math.sin(u * 47 + t * 23) * 0.4;
				const v = clean * lock + dirty * (1 - lock) * (0.6 + 0.4 * Math.sin(t * 3));
				const py = h / 2 - (v * h) / 2.6;
				if (x === 0) sctx.moveTo(x, py);
				else sctx.lineTo(x, py);
			}
			sctx.strokeStyle = lock > 0.5 ? '#d97a9c' : '#8a1a2b';
			sctx.lineWidth = Math.max(1.5, w / 260);
			sctx.shadowColor = sctx.strokeStyle;
			sctx.shadowBlur = 8;
			sctx.stroke();
			sctx.shadowBlur = 0;
		}

		function drawNoise() {
			if (!nctx || !nimg) return;
			const d = nimg.data;
			for (let k = 0; k < d.length; k += 4) {
				const v = Math.random() * 255;
				d[k] = v;
				d[k + 1] = v * 0.5;
				d[k + 2] = v * 0.7;
				d[k + 3] = 255;
			}
			nctx.putImageData(nimg, 0, 0);
		}

		/* torn, displaced bars in the palette */
		function drawTear(amount: number) {
			if (!tctx || !tear) return;
			const w = tear.width,
				h = tear.height;
			tctx.clearRect(0, 0, w, h);
			if (amount <= 0) return;
			const n = Math.round(4 + amount * 22);
			const cols = ['217, 122, 156', '138, 26, 43', '200, 32, 58', '239, 226, 236'];
			for (let k = 0; k < n; k++) {
				const by = Math.random() * h;
				const bh = 1 + Math.random() * (Math.random() < 0.2 ? 26 : 5);
				const bx = Math.random() * w * 0.7;
				const bw = w * (0.1 + Math.random() * 0.6);
				const c = cols[Math.floor(Math.random() * cols.length)];
				tctx.fillStyle = `rgba(${c}, ${(0.15 + Math.random() * 0.55) * amount})`;
				tctx.fillRect(bx, by, bw, bh);
			}
			// a few blocky digital artefacts
			for (let k = 0; k < Math.round(amount * 6); k++) {
				const s = 6 + Math.random() * 18;
				tctx.fillStyle = `rgba(${cols[k % 3]}, ${0.5 * amount})`;
				tctx.fillRect(Math.random() * w, Math.random() * h, s * (1 + Math.random() * 4), s);
			}
		}

		const tick = (now: number) => {
			const t = (now - born) / 1000;
			const p = Math.min((now - born) / duration, 1);
			const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
			progress = Math.round(e * 100);

			// log types out over the first 70% of the progress
			const lf = Math.min(p / 0.7, 1) * LOG.length;
			lines = Math.min(LOG.length, Math.floor(lf) + 1);
			typed = Math.floor((lf - Math.floor(lf)) * 1.8 * 60);
			if (lf >= LOG.length) typed = 999;
			while (stamp.length < lines) {
				stamp.push('[' + (t + stamp.length * 0.0137).toFixed(4).padStart(9, ' ') + ']');
			}

			locked = p >= lockAt;
			logoIn = p >= lockAt - 0.02;

			if (now - lastHex > 70) {
				lastHex = now;
				hex = [...hex.slice(1), hexRow((addr += 16))];
				drawNoise();
			}
			drawScope(t, Math.min(Math.max((p - lockAt + 0.08) / 0.12, 0), 1));

			const exit = exitStart < 0 ? -1 : (now - exitStart) / 900;

			// one-frame glitch bursts while booting
			if (!reduced && exit < 0) {
				if (now > nextBurst) {
					burstUntil = now + 50 + Math.random() * 90;
					nextBurst = now + (locked ? 900 : 380) + Math.random() * 900;
				}
				burst = now < burstUntil;
				drawTear(burst ? 0.6 : 0);
				if (inner) inner.style.transform = burst ? `translateX(${(Math.random() - 0.5) * 16}px)` : '';
			}

			// exit: tear into bands that drop out, with colour split and displaced bars
			if (!reduced && exit >= 0 && root && inner) {
				const u = Math.min(exit, 1);
				burst = u < 0.75;
				inner.style.clipPath = bandClip(bands, u);
				inner.style.transform = `translateX(${(Math.random() - 0.5) * 40 * (1 - u)}px) skewX(${(Math.random() - 0.5) * 8 * (1 - u)}deg)`;
				drawTear(u < 0.85 ? 1 - u * 0.6 : Math.max(0, (1 - u) * 3));
				if (u >= 1) {
					drawTear(0);
					root.style.visibility = 'hidden';
					cancelAnimationFrame(raf);
					return;
				}
			}
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', resize);
			document.documentElement.classList.remove('glitch-in');
		};
	});
</script>

<div
	class="loading-screen"
	class:instant
	class:leaving
	bind:this={root}
	aria-hidden="true"
>
	<div class="inner" class:burst class:locked bind:this={inner}>
		<canvas class="noise" bind:this={noise} width="160" height="100"></canvas>

		<!-- top bar -->
		<div class="topbar">
			<span class="brand">ANLE-OS <b>v2.6</b> <i>//</i> PORTFOLIO</span>
			<span class="mid"><span class="dot"></span>{instant ? 'BOOT SEQUENCE' : 'ROUTING'}</span>
			<span class="sig">
				SIGNAL
				<span class="bars">
					{#each [0, 1, 2, 3] as k}
						<span class:on={progress > 15 + k * 15 || (locked && k < 4)}></span>
					{/each}
				</span>
				CH.08
			</span>
		</div>

		<div class="panels" class:dimmed={logoIn}>
			<!-- boot log -->
			<div class="log">
				{#each LOG.slice(0, lines) as [st, txt, tone], k}
					<div class="line {tone}">
						<span class="ts">{stamp[k] ?? ''}</span>
						{#if st}<span class="st st-{st === 'WARN' ? 'warn' : st === 'OK' ? 'ok' : 'x'}">[{st.padStart(4, ' ').padEnd(4, ' ')}]</span>{/if}
						<span class="tx">{k === lines - 1 ? txt.slice(0, typed) : txt}</span>{#if k === lines - 1}<span class="caret">_</span>{/if}
					</div>
				{/each}
			</div>

			<!-- live readouts -->
			<div class="side">
				<div class="box">
					<div class="box-h"><span>MEM DUMP</span><span>/dev/archive</span></div>
					<div class="hex">
						{#each hex as row, k}
							<div class:hot={k === hex.length - 1}>{row}</div>
						{/each}
					</div>
				</div>

				<div class="box">
					<div class="box-h">
						<span>SCOPE</span><span class:ok={locked}>{locked ? 'LOCK' : 'HUNTING'}</span>
					</div>
					<canvas class="scope" bind:this={scope}></canvas>
				</div>

				<div class="box">
					<div class="box-h"><span>MEMORY MAP</span><span>{pad(Math.round(progress * 0.64), 2)} / 64 MB</span></div>
					<div class="mem">
						{#each Array(64) as _, k}
							<span
								class="cell"
								class:a={k / 64 < progress / 100 && k % 7 !== 3}
								class:b={k / 64 < progress / 100 && k % 7 === 3}
							></span>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<!-- logo glitches in once the signal locks -->
		<div class="logo-wrap" class:on={logoIn}>
			<div class="logo">
				<span class="copy c1"><Signature /></span>
				<span class="copy c2"><Signature /></span>
				<span class="main"><Signature /></span>
			</div>
			<div class="caption">SIGNAL LOCKED <i>//</i> HOT BOOT</div>
		</div>

		<!-- progress -->
		<div class="bottom">
			<span class="stage">{stage}</span>
			<span class="blocks">
				{#each Array(blocks) as _, k}
					<span class:on={k / blocks < progress / 100}></span>
				{/each}
			</span>
			<span class="pct">{pad(progress)}%</span>
		</div>

		<div class="scan"></div>
		<div class="lines"></div>
		<div class="vignette"></div>
	</div>

	<canvas class="tear" bind:this={tear}></canvas>
</div>

<span class="sr-only" role="status">Loading</span>

<style>
	.loading-screen {
		--k-pink: #d97a9c;
		--k-hot: #d97a9c;
		--k-orange: #8a1a2b;
		--k-crimson: #c8203a;
		--k-blush: #e5cfe0;
		--k-pale: #efe2ec;

		position: fixed;
		inset: 0;
		z-index: 10000;
		overflow: hidden;
		pointer-events: none;

		font-family: var(--font-mono);
		font-size: 14px;
		color: var(--k-blush);

		animation: fade-in 0.25s ease both;
	}

	.loading-screen.instant {
		animation: none;
	}

	.inner {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(90% 70% at 50% 50%, #221a22 0%, #141117 70%),
			#141117;
		will-change: transform, clip-path;
	}

	/* colour split on everything while a burst runs */
	.inner.burst {
		text-shadow:
			-2px 0 rgba(138, 26, 43, 0.85),
			2px 0 rgba(217, 122, 156, 0.85);
		filter: saturate(1.4) contrast(1.1);
	}

	.noise {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0.07;
		mix-blend-mode: screen;
		image-rendering: pixelated;
	}

	.tear {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		mix-blend-mode: screen;
	}

	/* ---------- top bar ---------- */

	.topbar {
		position: absolute;
		top: 28px;
		left: 40px;
		right: 40px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-bottom: 10px;
		border-bottom: 1px solid rgba(217, 122, 156, 0.25);
		font-size: 11px;
		letter-spacing: 0.18em;
	}

	.brand b {
		color: var(--k-pink);
		font-weight: 500;
	}

	.brand i,
	.caption i {
		color: var(--k-orange);
		font-style: normal;
	}

	.mid {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--k-pale);
	}

	.dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--k-crimson);
		box-shadow: 0 0 10px var(--k-crimson);
		animation: blink 0.8s steps(2, jump-none) infinite;
	}

	.sig {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.bars {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 12px;
	}

	.bars span {
		width: 4px;
		background: rgba(255, 156, 194, 0.2);
	}

	.bars span:nth-child(1) { height: 4px; }
	.bars span:nth-child(2) { height: 7px; }
	.bars span:nth-child(3) { height: 10px; }
	.bars span:nth-child(4) { height: 12px; }

	.bars span.on {
		background: var(--k-pink);
		box-shadow: 0 0 6px var(--k-pink);
	}

	/* ---------- panels ---------- */

	.panels {
		position: absolute;
		top: 84px;
		bottom: 92px;
		left: 40px;
		right: 40px;
		display: grid;
		grid-template-columns: minmax(0, 1fr) 400px;
		gap: 40px;
		transition:
			opacity 0.5s ease,
			filter 0.5s ease;
	}

	.panels.dimmed {
		opacity: 0.22;
		filter: blur(1.5px);
	}

	.log {
		display: flex;
		flex-direction: column;
		gap: 11px;
		white-space: pre;
		overflow: hidden;
	}

	.line {
		display: flex;
		gap: 12px;
	}

	.ts {
		color: rgba(255, 156, 194, 0.38);
	}

	.st-ok {
		color: var(--k-pink);
		text-shadow: 0 0 8px rgba(217, 122, 156, 0.6);
	}

	.st-warn {
		color: var(--k-orange);
		text-shadow: 0 0 8px rgba(138, 26, 43, 0.6);
	}

	.st-x {
		color: var(--k-pale);
	}

	.line.dim .tx {
		color: rgba(255, 156, 194, 0.6);
	}

	.line.pink .tx {
		color: var(--k-blush);
	}

	.line.orange .tx {
		color: var(--k-orange);
	}

	.line.pale .tx {
		color: var(--k-pale);
		text-shadow: 0 0 10px rgba(217, 122, 156, 0.7);
	}

	.caret {
		color: var(--k-pink);
		animation: blink 0.5s steps(2, jump-none) infinite;
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.box {
		border: 1px solid rgba(217, 122, 156, 0.22);
		padding: 10px 12px 12px;
		background: rgba(217, 122, 156, 0.025);
		position: relative;
	}

	.box::before,
	.box::after {
		content: '';
		position: absolute;
		width: 8px;
		height: 8px;
		border-color: var(--k-pink);
		border-style: solid;
	}

	.box::before {
		top: -1px;
		left: -1px;
		border-width: 1px 0 0 1px;
	}

	.box::after {
		bottom: -1px;
		right: -1px;
		border-width: 0 1px 1px 0;
	}

	.box-h {
		display: flex;
		justify-content: space-between;
		font-size: 10px;
		letter-spacing: 0.2em;
		color: rgba(255, 156, 194, 0.55);
		margin-bottom: 8px;
	}

	.box-h .ok {
		color: var(--k-pink);
		text-shadow: 0 0 8px var(--k-pink);
	}

	.hex {
		font-size: 12px;
		line-height: 1.6;
		color: rgba(255, 156, 194, 0.42);
		white-space: pre;
	}

	.hex .hot {
		color: var(--k-orange);
	}

	.scope {
		display: block;
		width: 100%;
		height: 120px;
	}

	.mem {
		display: grid;
		grid-template-columns: repeat(16, 1fr);
		gap: 3px;
	}

	.cell {
		height: 11px;
		background: rgba(255, 156, 194, 0.1);
	}

	.cell.a {
		background: var(--k-pink);
		box-shadow: 0 0 6px rgba(217, 122, 156, 0.5);
	}

	.cell.b {
		background: var(--k-orange);
	}

	/* ---------- logo ---------- */

	.logo-wrap {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 18px;
		opacity: 0;
	}

	.logo-wrap::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: min(820px, 95vw);
		height: min(420px, 60vw);
		transform: translate(-50%, -50%);
		background: radial-gradient(closest-side, rgba(7, 3, 8, 0.85), rgba(7, 3, 8, 0.4) 60%, transparent);
	}

	.logo-wrap.on {
		opacity: 1;
	}

	.logo {
		position: relative;
		width: min(540px, 78vw);
		aspect-ratio: 340 / 150;
	}

	.logo > span {
		position: absolute;
		inset: 0;
		display: block;
	}

	.logo > span :global(.signature) {
		display: block;
		width: 100%;
		height: 100%;
	}

	.logo-wrap.on .main {
		animation: logo-in 0.85s steps(1, end) both;
		filter: drop-shadow(0 0 18px rgba(217, 122, 156, 0.45));
	}

	/* colour-split copies: red and pink slices that jump, then settle
	   (greyscale first, so every part of the logo lands on the same hue) */
	.copy {
		opacity: 0;
		mix-blend-mode: screen;
	}

	.c1 {
		filter: grayscale(1) brightness(0.5) sepia(1) saturate(9) hue-rotate(-46deg); /* red */
	}

	.c2 {
		filter: grayscale(1) brightness(0.68) sepia(1) saturate(6) hue-rotate(-80deg); /* pink */
	}

	.logo-wrap.on .c1 {
		animation: slice-a 0.9s steps(1, end) both;
	}

	.logo-wrap.on .c2 {
		animation: slice-b 0.9s steps(1, end) both;
	}

	.inner.burst .logo-wrap.on .c1 {
		opacity: 0.9;
		transform: translate(-7px, 0);
		clip-path: inset(30% 0 45% 0);
	}

	.inner.burst .logo-wrap.on .c2 {
		opacity: 0.9;
		transform: translate(6px, 0);
		clip-path: inset(62% 0 12% 0);
	}

	.caption {
		position: relative;
		font-size: 11px;
		letter-spacing: 0.32em;
		color: var(--k-pink);
		text-shadow: 0 0 10px rgba(217, 122, 156, 0.6);
		opacity: 0;
	}

	.logo-wrap.on .caption {
		animation: caption-in 0.6s steps(6, end) 0.45s both;
	}

	/* ---------- bottom ---------- */

	.bottom {
		position: absolute;
		left: 40px;
		right: 40px;
		bottom: 34px;
		display: flex;
		align-items: center;
		gap: 18px;
		padding-top: 12px;
		border-top: 1px solid rgba(217, 122, 156, 0.25);
		font-size: 11px;
		letter-spacing: 0.18em;
	}

	.stage {
		min-width: 170px;
		color: var(--k-pale);
	}

	.locked .stage {
		color: var(--k-pink);
		text-shadow: 0 0 8px var(--k-pink);
	}

	.blocks {
		flex: 1;
		display: flex;
		gap: 3px;
	}

	.blocks span {
		flex: 1;
		height: 8px;
		background: rgba(255, 156, 194, 0.1);
	}

	.blocks span.on {
		background: linear-gradient(90deg, var(--k-crimson), var(--k-pink));
		box-shadow: 0 0 6px rgba(217, 122, 156, 0.5);
	}

	.blocks span.on:nth-child(7n + 4) {
		background: var(--k-orange);
	}

	.pct {
		color: var(--k-pink);
		min-width: 44px;
		text-align: right;
	}

	/* ---------- CRT surface ---------- */

	.lines {
		position: absolute;
		inset: 0;
		background: repeating-linear-gradient(
			to bottom,
			rgba(0, 0, 0, 0) 0 2px,
			rgba(0, 0, 0, 0.28) 2px 3px
		);
	}

	.scan {
		position: absolute;
		left: 0;
		right: 0;
		height: 140px;
		background: linear-gradient(to bottom, transparent, rgba(217, 122, 156, 0.06), transparent);
		animation: scan 2.6s linear infinite;
	}

	.vignette {
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0, 0, 0, 0.6) 100%);
	}

	/* ---------- the page jolts into place as the screen tears away ---------- */

	:global(html.glitch-in .site > :not(.loading-screen):not(.sr-only)) {
		animation: page-jolt 0.9s steps(1, end) both;
	}

	@keyframes page-jolt {
		0% { transform: translate(-14px, 0) skewX(-4deg); filter: saturate(1.6) hue-rotate(-12deg); }
		8% { transform: translate(18px, 0) skewX(3deg); }
		16% { transform: translate(-6px, 2px); filter: saturate(1.3) contrast(1.15); }
		26% { transform: translate(10px, 0) skewX(-2deg); }
		38% { transform: translate(-3px, 0); filter: none; }
		52% { transform: translate(4px, 0); }
		64%,
		100% { transform: none; filter: none; }
	}

	@keyframes logo-in {
		0% { opacity: 0; transform: translate(0, 0); clip-path: inset(0 0 100% 0); }
		8% { opacity: 1; transform: translate(-14px, 0) skewX(-10deg); clip-path: inset(20% 0 50% 0); }
		16% { opacity: 0.3; transform: translate(10px, 0); clip-path: inset(55% 0 10% 0); }
		24% { opacity: 1; transform: translate(-6px, 0) skewX(6deg); clip-path: inset(0 0 40% 0); }
		34% { opacity: 0.6; transform: translate(4px, 0); clip-path: inset(10% 0 0 0); }
		46% { opacity: 1; transform: translate(-2px, 0); clip-path: none; }
		60%,
		100% { opacity: 1; transform: none; clip-path: none; }
	}

	@keyframes slice-a {
		0% { opacity: 0; }
		6% { opacity: 0.95; transform: translate(-16px, 0); clip-path: inset(12% 0 70% 0); }
		14% { transform: translate(-22px, 1px); clip-path: inset(48% 0 30% 0); }
		22% { transform: translate(-9px, 0); clip-path: inset(70% 0 6% 0); }
		32% { transform: translate(-12px, 0); clip-path: inset(30% 0 52% 0); }
		44% { transform: translate(-4px, 0); clip-path: inset(5% 0 85% 0); }
		56%,
		100% { opacity: 0; }
	}

	@keyframes slice-b {
		0% { opacity: 0; }
		4% { opacity: 0.95; transform: translate(14px, 0); clip-path: inset(56% 0 20% 0); }
		12% { transform: translate(20px, 0); clip-path: inset(22% 0 60% 0); }
		20% { transform: translate(7px, -1px); clip-path: inset(80% 0 4% 0); }
		30% { transform: translate(11px, 0); clip-path: inset(40% 0 44% 0); }
		42% { transform: translate(3px, 0); clip-path: inset(64% 0 22% 0); }
		54%,
		100% { opacity: 0; }
	}

	@keyframes caption-in {
		0% { opacity: 0; letter-spacing: 0.6em; }
		50% { opacity: 0.5; }
		100% { opacity: 1; letter-spacing: 0.32em; }
	}

	@keyframes blink {
		50% { opacity: 0.2; }
	}

	@keyframes scan {
		from { top: -140px; }
		to { top: 100%; }
	}

	@keyframes fade-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes fade-out {
		to { opacity: 0; }
	}

	/* ---------- small screens: log only ---------- */

	@media (max-width: 820px) {
		.panels {
			grid-template-columns: 1fr;
			left: 20px;
			right: 20px;
		}

		.side {
			display: none;
		}

		.topbar,
		.bottom {
			left: 20px;
			right: 20px;
		}

		.topbar .mid,
		.ts {
			display: none;
		}

		.loading-screen {
			font-size: 11px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.loading-screen.leaving {
			animation: fade-out 0.6s ease forwards;
		}

		.scan,
		.dot,
		.caret {
			animation: none;
		}

		.logo-wrap.on .main,
		.logo-wrap.on .c1,
		.logo-wrap.on .c2 {
			animation: none;
		}
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
</style>
