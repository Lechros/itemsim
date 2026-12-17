/// <reference types="vitest/config" />
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { defineConfig, loadEnv, type ConfigEnv, type ProxyOptions, type UserConfig } from 'vite';

function devProxy({ command, mode, isPreview }: ConfigEnv): UserConfig {
	if (command !== 'serve' || isPreview) return {};

	const api = '/api';
	const image = '/image';
	const define = {
		'import.meta.env.VITE_API_BASE_URL': JSON.stringify(api),
		'import.meta.env.VITE_IMAGE_BASE_URL': JSON.stringify(image)
	};
	if (mode === 'test') return { define };

	const env = loadEnv(mode, process.cwd(), ['API_PROXY_TARGET', 'IMAGE_PROXY_TARGET']);
	function proxy(prefix: string, key: string): ProxyOptions {
		const target = env[key]?.trim();
		if (!target) throw new Error(`Missing ${key} in .env.local`);
		return { target, changeOrigin: true, rewrite: (path) => path.slice(prefix.length) };
	}
	return {
		define,
		server: {
			proxy: {
				[api + '/']: proxy(api, 'API_PROXY_TARGET'),
				[image + '/']: proxy(image, 'IMAGE_PROXY_TARGET')
			}
		}
	};
}

export default defineConfig((config) => ({
	...devProxy(config),
	plugins: [sveltekit({ adapter: adapter(), preprocess: vitePreprocess() }), tailwindcss()],

	test: {
		projects: [
			{
				extends: true,
				plugins: [svelteTesting()],

				test: {
					name: 'client',
					environment: 'jsdom',
					clearMocks: true,
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**'],
					setupFiles: ['./vitest-setup-client.ts']
				}
			},
			{
				extends: true,

				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
}));
