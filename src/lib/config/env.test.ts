import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => {
	vi.unstubAllEnvs();
	vi.resetModules();
});

test('필수 환경변수에서 VITE_ 접두사만 제거한다', async () => {
	vi.stubEnv('VITE_API_BASE_URL', '/api');
	vi.stubEnv('VITE_IMAGE_BASE_URL', 'https://images.example.com');
	vi.stubEnv('VITE_OTHER', 'other');

	const { env } = await import('./env');

	expect(env).toEqual({
		API_BASE_URL: '/api',
		IMAGE_BASE_URL: 'https://images.example.com'
	});
});

test.each([undefined, '', '   '])(
	'누락되거나 비어 있는 값(%s)의 실제 설정 이름을 모두 표시한다',
	async (value) => {
		vi.stubEnv('VITE_API_BASE_URL', value);
		vi.stubEnv('VITE_IMAGE_BASE_URL', value);

		await expect(import('./env')).rejects.toThrow(
			'Missing or invalid environment variables:\n - VITE_API_BASE_URL\n - VITE_IMAGE_BASE_URL'
		);
	}
);
