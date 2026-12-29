<script lang="ts">
	/*
	 * Home background: the photo with a soft vignette.
	 *
	 * While it is on screen (and no panel is open) it puts `scope-on` on <html>,
	 * which tells CursorHUD to swap its ring for the red sniper crosshair.
	 */
	let {
		src,
		paused = false
	}: {
		src: string;
		paused?: boolean;
	} = $props();

	$effect(() => {
		const root = document.documentElement;
		root.classList.toggle('scope-on', !paused);
		return () => root.classList.remove('scope-on');
	});
</script>

<div
	class="motion-bg"
	aria-hidden="true"
>
	<img
		{src}
		alt=""
	/>
	<div class="vignette"></div>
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
</style>
