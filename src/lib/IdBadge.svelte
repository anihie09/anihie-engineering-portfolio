<script lang="ts">
	import Signature from '$lib/Signature.svelte';

	/*
	 * One ID badge hanging from a lanyard, in a clear acrylic holder.
	 * The card has two sides and flips over when clicked (or Enter / Space):
	 *   front: the ANIHIE logo on a dark card
	 *   back:  photo + details on a light card with the accent stripe
	 * It sways gently; hovering straightens it.
	 */
	let {
		photo,
		photoPosition = '50% 30%',
		fields
	}: {
		photo: string;
		photoPosition?: string;
		fields: { label: string; value: string }[];
	} = $props();

	// false = logo side showing, true = info side showing
	let flipped = $state(false);

	// a fixed, barcode-looking pattern of bar widths
	const bars = (() => {
		const out: { x: number; w: number }[] = [];
		let x = 0;
		let seed = 7;
		const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
		while (x < 96) {
			const w = rand() < 0.65 ? 1 : rand() < 0.6 ? 2 : 3;
			out.push({ x, w });
			x += w + (rand() < 0.6 ? 1 : 2);
		}
		return out;
	})();
</script>

{#snippet lanyard()}
	<div
		class="lanyard"
		aria-hidden="true"
	>
		<span class="strap"><span class="strap-text">ANIHIE · ANIHIE · ANIHIE</span></span>
		<svg
			class="clip"
			viewBox="0 0 40 56"
		>
			<defs>
				<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stop-color="#f4f1f2" />
					<stop offset="0.45" stop-color="#8d8589" />
					<stop offset="0.7" stop-color="#e8e2e5" />
					<stop offset="1" stop-color="#5d555a" />
				</linearGradient>
			</defs>
			<rect x="11" y="0" width="18" height="12" rx="3" fill="none" stroke="url(#metal)" stroke-width="3" />
			<rect x="15" y="11" width="10" height="9" rx="2" fill="url(#metal)" />
			<circle cx="20" cy="27" r="7" fill="none" stroke="url(#metal)" stroke-width="3" />
			<path d="M20 34 L20 44 Q20 50 14 50 L12 50" fill="none" stroke="url(#metal)" stroke-width="3" stroke-linecap="round" />
			<rect x="17" y="38" width="6" height="18" rx="2" fill="url(#metal)" />
		</svg>
	</div>
{/snippet}

{#snippet holderTop()}
	<div
		class="holder-top"
		aria-hidden="true"
	>
		<span class="hole"></span>
		<span class="slot"></span>
		<span class="hole"></span>
	</div>
{/snippet}

<div class="badges">
	<figure class="badge">
		{@render lanyard()}
		<div class="holder">
			{@render holderTop()}

			<button
				type="button"
				class="flipper"
				class:flipped
				aria-pressed={flipped}
				aria-label={flipped ? 'ID badge, details side. Click to flip to the logo side.' : 'ID badge, logo side. Click to flip to the details side.'}
				onclick={() => (flipped = !flipped)}
			>
				<!-- ===== FRONT: the logo ===== -->
				<div
					class="card card-front face"
					aria-hidden={flipped}
				>
					<div class="cf-top">
						<span>PORTFOLIO PASS</span>
						<span>2026</span>
					</div>
					<span
						class="chip"
						aria-hidden="true"
					></span>
					<div class="cf-logo">
						<Signature />
					</div>
					<div class="cf-bottom">
						<span class="cf-rule"></span>
						<span>MECHANICAL ENGINEERING ARCHIVE</span>
						<span class="cf-no">NO. 0001 · ALL AREAS</span>
					</div>
				</div>

				<!-- ===== BACK: photo and details ===== -->
				<div
					class="card card-info face back"
					aria-hidden={!flipped}
				>
					<div class="ci-main">
						<div class="ci-logo">AN.LE</div>
						<span class="ci-rule"></span>

						<div class="ci-id">
							<img
								src={photo}
								alt="Ani Le"
								style="object-position: {photoPosition};"
							/>
							<div class="ci-marks">
								<span class="ci-tag">USC</span>
								<svg
									class="ci-star"
									viewBox="0 0 24 24"
									aria-hidden="true"
								>
									<path d="M12 1 Q13.3 10.7 23 12 Q13.3 13.3 12 23 Q10.7 13.3 1 12 Q10.7 10.7 12 1 Z" />
								</svg>
							</div>
						</div>

						<dl class="ci-fields">
							{#each fields as f}
								<div>
									<dt>{f.label}</dt>
									<dd>{f.value}</dd>
								</div>
							{/each}
						</dl>

						<div class="ci-foot">
							<span class="ci-rule"></span>
							<div class="ci-foot-row">
								<svg
									class="barcode"
									viewBox="0 0 96 20"
									preserveAspectRatio="none"
									aria-hidden="true"
								>
									{#each bars as b}
										<rect x={b.x} y="0" width={b.w} height="20" />
									{/each}
								</svg>
								<span class="ci-fine">AN.LE<br />ENGINEERING<br />PORTFOLIO</span>
							</div>
						</div>
					</div>

					<div
						class="ci-band"
						aria-hidden="true"
					>
						<span>ENGINEER</span>
					</div>
				</div>
			</button>

			<span
				class="glare"
				aria-hidden="true"
			></span>
		</div>
	</figure>

	<p
		class="hint"
		aria-hidden="true"
	>
		<span class="hint-icon">↻</span> CLICK TO FLIP
	</p>
</div>

<style>
	.badges {
		--card-w: 188px;
		--card-h: 286px;

		position: relative;

		display: flex;
		flex-direction: column;
		align-items: center;

		padding-top: 6px;

		/* the card is designed at 188px and scaled up as a whole */
		zoom: 1.32;
	}

	figure {
		margin: 0;
	}

	/* ---------- each badge swings from its clip ---------- */

	.badge {
		position: relative;

		display: flex;
		flex-direction: column;
		align-items: center;

		transform-origin: 50% 0;
		transition:
			transform 600ms cubic-bezier(0.22, 1, 0.36, 1),
			filter 600ms ease;

		animation:
			drop 1.1s cubic-bezier(0.22, 1, 0.36, 1) both,
			sway 7s ease-in-out 1.1s infinite alternate;
	}

	.badge {
		--tilt: 2deg;
		animation-delay: 0.05s, 1.15s;
	}

	.badge:hover {
		filter: brightness(1.04);
		animation-play-state: paused;
		transform: rotate(0deg) translateY(-3px);
	}

	/* ---------- the flipping card ---------- */

	.flipper {
		position: relative;
		display: block;

		width: var(--card-w);
		height: var(--card-h);
		padding: 0;

		background: none;
		border: 0;
		border-radius: 4px;

		font: inherit;
		color: inherit;
		text-align: left;

		cursor: pointer;

		transform-style: preserve-3d;
		transition: transform 900ms cubic-bezier(0.65, 0, 0.25, 1);
	}

	.flipper.flipped {
		transform: rotateY(180deg);
	}

	.flipper:focus-visible {
		outline: 1px solid var(--hot-red);
		outline-offset: 4px;
	}

	/* both sides sit in the same place (more specific than .card) */
	.flipper .face {
		position: absolute;
		inset: 0;

		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}

	.flipper .face.back {
		transform: rotateY(180deg);
	}

	.holder {
		perspective: 1100px;
	}

	.hint {
		display: flex;
		align-items: center;
		gap: 6px;

		margin: 12px 0 0;

		font-family: var(--font-mono);
		font-size: 6.5px;
		letter-spacing: 0.3em;

		color: rgba(255, 255, 255, 0.4);
	}

	.hint-icon {
		font-size: 9px;
		color: var(--hot-red);
	}

	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-40px) rotate(var(--tilt));
		}

		to {
			opacity: 1;
			transform: translateY(0) rotate(var(--tilt));
		}
	}

	@keyframes sway {
		from { transform: rotate(var(--tilt)); }
		to { transform: rotate(calc(var(--tilt) + 1.4deg)); }
	}

	/* ---------- lanyard + clip ---------- */

	.lanyard {
		position: relative;

		display: flex;
		flex-direction: column;
		align-items: center;

		margin-bottom: -6px;
	}

	.strap {
		position: relative;

		width: 16px;
		height: 64px;

		overflow: hidden;

		background: linear-gradient(90deg, #1c1418, #2a1d23 50%, #1c1418);
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);

		/* fades out toward the top, as if it runs off the panel */
		-webkit-mask-image: linear-gradient(180deg, transparent, #000 45%);
		mask-image: linear-gradient(180deg, transparent, #000 45%);
	}

	.strap-text {
		position: absolute;
		left: 50%;
		top: 0;

		font-family: var(--font-mono);
		font-size: 7px;
		letter-spacing: 0.3em;
		white-space: nowrap;

		color: var(--hot-red);

		writing-mode: vertical-rl;
		transform: translateX(-50%);
	}

	.clip {
		width: 26px;
		height: 36px;
		margin-top: -2px;

		filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6));
	}

	/* ---------- acrylic holder ---------- */

	.holder {
		position: relative;

		width: calc(var(--card-w) + 16px);
		padding: 0 8px 8px;
		box-sizing: border-box;

		border-radius: 12px;

		background: linear-gradient(160deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.03) 40%, rgba(228, 138, 169, 0.06));
		border: 1px solid rgba(255, 120, 170, 0.45);

		box-shadow:
			inset 0 0 0 1px rgba(255, 255, 255, 0.06),
			inset 0 0 18px rgba(228, 138, 169, 0.12),
			0 18px 40px rgba(0, 0, 0, 0.55);

		-webkit-backdrop-filter: blur(2px);
		backdrop-filter: blur(2px);
	}

	.holder-top {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 22px;

		height: 26px;
	}

	.hole {
		width: 7px;
		height: 7px;

		border-radius: 50%;
		border: 1px solid rgba(255, 140, 180, 0.6);
		background: rgba(0, 0, 0, 0.5);
	}

	.slot {
		width: 44px;
		height: 7px;

		border-radius: 4px;
		border: 1px solid rgba(255, 140, 180, 0.6);
		background: rgba(0, 0, 0, 0.5);
	}

	/* diagonal reflection across the plastic */
	.glare {
		position: absolute;
		inset: 0;

		border-radius: 12px;

		background: linear-gradient(118deg, transparent 30%, rgba(255, 255, 255, 0.12) 38%, transparent 46%, transparent 64%, rgba(255, 255, 255, 0.06) 70%, transparent 76%);

		pointer-events: none;
	}

	/* ---------- cards ---------- */

	.card {
		position: relative;

		width: var(--card-w);
		height: var(--card-h);

		overflow: hidden;
		border-radius: 4px;
	}

	/* ----- front ----- */

	.card-front {
		display: flex;
		flex-direction: column;

		padding: 14px 14px 12px;
		box-sizing: border-box;

		background:
			repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 12px),
			repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 12px),
			radial-gradient(ellipse 90% 60% at 50% 48%, rgba(217, 122, 156, 0.16), transparent 70%),
			linear-gradient(170deg, #17101a, #0b0809 70%);

		color: rgba(255, 255, 255, 0.7);
		font-family: var(--font-mono);
	}

	.cf-top {
		display: flex;
		justify-content: space-between;

		font-size: 7px;
		letter-spacing: 0.22em;
	}

	.chip {
		width: 26px;
		height: 20px;
		margin-top: 14px;

		border-radius: 4px;
		background:
			linear-gradient(90deg, transparent 45%, rgba(0, 0, 0, 0.35) 45% 55%, transparent 55%),
			linear-gradient(0deg, transparent 30%, rgba(0, 0, 0, 0.3) 30% 36%, transparent 36% 64%, rgba(0, 0, 0, 0.3) 64% 70%, transparent 70%),
			linear-gradient(135deg, #e9e3e6, #9a9196 55%, #d8d1d5);
	}

	.cf-logo {
		width: 150px;
		height: 66px;
		margin: auto auto;
	}

	.cf-bottom {
		display: flex;
		flex-direction: column;
		gap: 4px;

		font-size: 6.5px;
		letter-spacing: 0.12em;
		white-space: nowrap;
	}

	.cf-rule {
		display: block;
		width: 100%;
		height: 1px;
		margin-bottom: 4px;

		background: var(--accent-grad);
	}

	.cf-no {
		color: var(--hot-red);
	}

	/* ----- info ----- */

	.card-info {
		display: flex;

		background: #f4eff1;
		color: #150e12;
	}

	.ci-main {
		flex: 1;
		min-width: 0;

		display: flex;
		flex-direction: column;

		padding: 11px 10px 9px 11px;
	}

	.ci-logo {
		font-family: var(--font-display);
		font-size: 17px;
		font-style: italic;
		font-weight: 700;
		letter-spacing: 0.04em;
		line-height: 1;

		background: var(--accent-grad);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}

	.ci-rule {
		display: block;
		height: 1px;
		margin: 7px 0 9px;

		background: var(--strawberry);
		opacity: 0.8;
	}

	.ci-id {
		display: flex;
		gap: 8px;
	}

	.ci-id img {
		display: block;
		width: 78px;
		height: 96px;

		object-fit: cover;
		border-radius: 2px;
	}

	.ci-marks {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
	}

	.ci-tag {
		padding: 3px 4px;

		border: 1px solid var(--strawberry);
		border-radius: 2px;

		font-family: var(--font-display);
		font-size: 7px;
		font-weight: 700;
		letter-spacing: 0.08em;

		color: var(--strawberry);
	}

	.ci-star {
		width: 12px;
		height: 12px;
		fill: var(--hot-red);
	}

	.ci-fields {
		display: flex;
		flex-direction: column;
		gap: 5px;

		margin: 10px 0 0;
	}

	.ci-fields dt {
		font-family: var(--font-mono);
		font-size: 5.5px;
		letter-spacing: 0.22em;
		color: #8a7d84;
	}

	.ci-fields dd {
		margin: 1px 0 0;

		font-family: var(--font-display);
		font-size: 8.5px;
		font-weight: 600;
		letter-spacing: 0.04em;
		line-height: 1.2;
		text-transform: uppercase;
	}

	.ci-foot {
		margin-top: auto;
	}

	.ci-foot .ci-rule {
		margin: 0 0 6px;
	}

	.ci-foot-row {
		display: flex;
		align-items: flex-end;
		gap: 6px;
	}

	.barcode {
		width: 66px;
		height: 16px;
		fill: #150e12;
	}

	.ci-fine {
		font-family: var(--font-mono);
		font-size: 4.5px;
		line-height: 1.35;
		letter-spacing: 0.12em;
		color: #6d6168;
	}

	.ci-band {
		position: relative;

		width: 44px;

		display: flex;
		align-items: center;
		justify-content: center;

		background: linear-gradient(180deg, #c8203a, #d97a9c 70%, #e48aa9);
	}

	.ci-band span {
		font-family: var(--font-display);
		font-size: 34px;
		font-weight: 700;
		letter-spacing: 0.06em;
		line-height: 1;
		white-space: nowrap;

		color: transparent;
		-webkit-text-stroke: 1px rgba(255, 255, 255, 0.95);

		writing-mode: vertical-rl;
	}

	/* narrow screens: a little smaller */
	@media (max-width: 560px) {
		.badges {
			zoom: 1.1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.flipper {
			transition: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.badge {
			animation: none;
			transform: rotate(var(--tilt));
		}
	}
</style>
