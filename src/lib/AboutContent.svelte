<script lang="ts">
	import IdBadge from '$lib/IdBadge.svelte';

	/* ---------------------------------------------------------
	   CONTENT — edit the text here
	   --------------------------------------------------------- */

	// details list (label / value)
	const facts = [
		{ label: 'SCHOOL', value: 'University of Southern California' },
		{ label: 'MAJOR', value: 'Mechanical Engineering' },
		{ label: 'YEAR', value: 'Junior' },
		{ label: 'AFFILIATIONS', value: 'Advanced Robotic Combat, Society of Women Engineers, College Track' },
		{ label: 'ORIGIN', value: 'Oakland' },
		{ label: 'ETHNICITY', value: 'Vietnamese' },
		{ label: 'SEX', value: 'F' }
	];

	// what the ID card shows
	const badgeFields = [
		{ label: 'NAME', value: 'Ani Le' },
		{ label: 'MAJOR', value: 'Mechanical Engineering' },
		{ label: 'YEAR', value: 'Junior · USC' },
		{ label: 'ORIGIN', value: 'Oakland' }
	];

	// introduction (each string is a paragraph)
	const intro = [
		'Ani has had a range of interests from sustainable fashion, product design to biomimicry within robotics. Her main focus is on how automated engineering can contribute to environmental sustainability.',
		'She prefers exploring new terrains with a team that allows room for collaboration, creativity and connections that will last after projects.'
	];

</script>

<div class="about-page">
	<!-- =================================================
	     HERO: ID badges + profile
	     ================================================= -->

	<section class="hero">
		<div class="badge-col">
			<IdBadge
				photo="/about-photo.png"
				photoPosition="48% 22%"
				fields={badgeFields}
			/>
		</div>

		<div class="profile">
			<p class="kicker"><span class="dot"></span>PROFILE</p>

			<div class="intro">
				{#each intro as paragraph, n}
					<p style="--p: {n};">{paragraph}</p>
				{/each}
			</div>

			<dl class="facts">
				{#each facts as f, i}
					<div
						class="fact"
						style="--i: {i};"
					>
						<dt>{f.label}</dt>
						<dd>{f.value}</dd>
					</div>
				{/each}
			</dl>
		</div>
	</section>
</div>

<style>
	.about-page {
		box-sizing: border-box;

		max-width: 980px;
		margin: 0 auto;
		padding: clamp(28px, 4vh, 44px) clamp(24px, 4vw, 56px) 64px;

		color: #f3eef1;
		font-family: var(--font-body);
	}

	/* =====================================================
	   HERO
	   ===================================================== */

	.hero {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: clamp(32px, 5vw, 64px);
		align-items: start;
	}

	.badge-col {
		width: 340px;
	}

	.profile {
		padding-top: 44px;

		animation: rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.25s both;
	}

	.kicker {
		display: flex;
		align-items: center;
		gap: 10px;

		margin: 0 0 18px;

		font-family: var(--font-mono);
		font-size: 10px;
		letter-spacing: 0.32em;

		color: rgba(255, 255, 255, 0.55);
	}

	.dot {
		width: 5px;
		height: 5px;
		border-radius: 50%;

		background: var(--hot-red);
		box-shadow: 0 0 8px var(--hot-red-glow);
	}

	.intro p {
		margin: 0 0 12px;

		font-size: 14px;
		line-height: 1.75;
		letter-spacing: 0.005em;

		color: rgba(255, 255, 255, 0.82);
	}

	.intro p:first-child {
		font-size: 16px;
		line-height: 1.6;
		color: #ffffff;
	}

	/* label / value rows */
	.facts {
		margin: 24px 0 0;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
	}

	.fact {
		display: grid;
		grid-template-columns: 118px 1fr;
		align-items: baseline;
		gap: 12px;

		padding: 9px 0;

		border-top: 1px solid rgba(255, 255, 255, 0.1);

		animation: rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) calc(0.4s + var(--i) * 0.05s) both;
	}

	.fact dt {
		font-family: var(--font-mono);
		font-size: 9px;
		letter-spacing: 0.26em;

		color: rgba(255, 255, 255, 0.42);
	}

	.fact dd {
		margin: 0;

		font-size: 13px;
		line-height: 1.45;

		color: rgba(255, 255, 255, 0.92);
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(8px);
		}

		to {
			opacity: 1;
			transform: none;
		}
	}

	/* =====================================================
	   RESPONSIVE
	   ===================================================== */

	.hero > * {
		min-width: 0;
	}

	@media (max-width: 900px) {
		.hero {
			grid-template-columns: 1fr;
		}

		.badge-col {
			width: auto;
		}

		.fact {
			grid-template-columns: 96px 1fr;
		}

		.profile {
			padding-top: 8px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.profile,
		.fact {
			animation: none;
		}

	}
</style>
