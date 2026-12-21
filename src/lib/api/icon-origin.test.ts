import { afterEach, expect, test, vi } from 'vitest';
import { getIconOrigin } from './icon-origin';

afterEach(() => vi.unstubAllGlobals());

test('음수와 0을 포함한 좌표를 그대로 반환한다', async () => {
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([-1, 0])));
	await expect(getIconOrigin('/origin')).resolves.toEqual([-1, 0]);
});

test('HTTP 오류는 응답 본문이 좌표 형식이어도 실패로 처리한다', async () => {
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([0, 32], { status: 404 })));
	await expect(getIconOrigin('/origin')).rejects.toThrow('404');
});

test.each([null, {}, [1], [0, '32'], [0, 32, 1]].map((body) => ({ body })))(
	'잘못된 좌표 $body 를 거부한다',
	async ({ body }) => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body)));
		await expect(getIconOrigin('/origin')).rejects.toThrow('좌표');
	}
);
