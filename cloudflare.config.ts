import { defineConfig } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'itemsim',
		compatibilityDate: '2026-11-27',
		workersDev: false,
		previewUrls: false,
		observability: {
			logs: { enabled: true },
			traces: { enabled: true }
		}
	}
});
