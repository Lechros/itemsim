import { afterEach, expect, test, vi } from 'vitest';
import { getGearHash } from './gear';

vi.mock('#lib/config/env.ts', () => ({ env: { API_BASE_URL: 'https://api.example.com' } }));
afterEach(() => vi.unstubAllGlobals());

test.each([404, 500])('장비 해시 조회의 HTTP %i를 호출자에게 전달한다', async (status) => {
	vi.stubGlobal(
		'fetch',
		vi.fn().mockResolvedValue(Response.json({ message: 'error' }, { status }))
	);

	await expect(getGearHash(1302081)).rejects.toMatchObject({ response: { status } });
});
