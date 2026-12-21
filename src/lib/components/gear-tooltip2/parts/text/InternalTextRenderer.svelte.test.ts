import { render } from '@testing-library/svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { FontRender } from '../../font-render/FontRender.svelte.ts';
import InternalTextRenderer from './InternalTextRenderer.svelte';

async function renderText(text: string) {
	const fillRect = vi.fn();
	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
		fillRect
	} as unknown as CanvasRenderingContext2D);

	// 가로 4칸인 A와 공백, 한 칸인 콜론. 각 글자의 첫 픽셀만 그린다.
	const font = new Uint8Array([65, 0, 4, 1, 1, 32, 0, 4, 1, 0, 58, 0, 1, 1, 1]);
	const fontRender = new FontRender(Promise.resolve(font.buffer));
	await vi.waitFor(() => expect(fontRender.isLoading).toBe(false));
	const { container } = render(InternalTextRenderer, {
		items: [...text].map((char) => ({ char, color: 'white' })),
		fontRender,
		lineHeight: 1,
		maxWidth: 5
	});
	const canvas = container.querySelector('canvas')!;
	return { width: canvas.width, height: canvas.height, pixels: fillRect.mock.calls };
}

describe('장비 툴팁의 자동 줄바꿈', () => {
	afterEach(() => vi.restoreAllMocks());

	test('폭을 넘긴 공백 뒤의 좁은 글자도 다음 줄 첫 칸에 그린다', async () => {
		expect(await renderText('A :A')).toEqual({
			width: 5,
			height: 2,
			pixels: [
				[0, 0, 1, 1],
				[0, 1, 1, 1],
				[1, 1, 1, 1]
			]
		});
	});

	test('원문 줄바꿈 뒤의 들여쓰기는 유지한다', async () => {
		expect(await renderText('A\n :')).toEqual({
			width: 5,
			height: 2,
			pixels: [
				[0, 0, 1, 1],
				[4, 1, 1, 1]
			]
		});
	});

	test('폭을 넘긴 공백 뒤에 줄바꿈이나 문자열 끝이 오면 빈 줄을 추가하지 않는다', async () => {
		expect(await renderText('A \nA ')).toEqual({
			width: 4,
			height: 2,
			pixels: [
				[0, 0, 1, 1],
				[0, 1, 1, 1]
			]
		});
	});
});
