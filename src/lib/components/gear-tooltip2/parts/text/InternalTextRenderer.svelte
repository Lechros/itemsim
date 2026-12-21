<script lang="ts">
	import type { FontRender } from '#lib/components/gear-tooltip2/font-render/FontRender.svelte.ts';

	const {
		items,
		fontRender,
		lineHeight,
		maxWidth
	}: {
		items: {
			char: string;
			color: string;
		}[];
		fontRender?: FontRender;
		lineHeight: number;
		maxWidth?: number;
	} = $props();

	let canvas = $state<HTMLCanvasElement | null>(null);

	$effect(() => {
		if (fontRender && !fontRender.isLoading && canvas) {
			const glyphs = [];
			let canvasWidth = 0;
			let canvasHeight = 0;
			let x = 0;
			let y = 0;
			let wrapPending = false;

			for (const { char, color } of items) {
				if (char === '\n') {
					x = 0;
					y += lineHeight;
					wrapPending = false;
					continue;
				}

				const glyph = fontRender.getCharacter(char.charCodeAt(0));
				if (!glyph) continue;

				if (wrapPending || (maxWidth && x + glyph.width > maxWidth)) {
					if (char === ' ') {
						// 다음 글자가 올 때 줄을 바꿔서 줄 끝 공백만으로 빈 줄이 생기지 않게 한다.
						wrapPending = true;
						continue;
					}
					x = 0;
					y += lineHeight;
					wrapPending = false;
				}

				glyphs.push({ glyph, color, x, y });
				x += glyph.width;
				canvasWidth = Math.max(canvasWidth, x);
				canvasHeight = y + lineHeight;
			}

			canvas.width = canvasWidth;
			canvas.height = canvasHeight;
			const ctx = canvas.getContext('2d')!;

			for (const { glyph, color, x, y } of glyphs) {
				const { width, height, bits } = glyph;
				const yOffset = lineHeight - height; // align to baseline

				ctx.fillStyle = color;
				for (let yi = 0; yi < height; yi++) {
					for (let xi = 0; xi < width; xi++) {
						if (bits[yi * width + xi]) {
							ctx.fillRect(x + xi, y + yi + yOffset, 1, 1);
						}
					}
				}
			}
		}
	});
</script>

<canvas bind:this={canvas}>{items.map((item) => item.char).join('')}</canvas>

<style>
	canvas {
		image-rendering: pixelated;
	}
</style>
