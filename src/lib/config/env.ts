const required = ['API_BASE_URL', 'IMAGE_BASE_URL'] as const;
type Env = Record<(typeof required)[number], string>;

function createEnv() {
	const values = {} as Env;
	const missing: string[] = [];

	for (const key of required) {
		const name = `VITE_${key}`;
		const value: unknown = import.meta.env[name];
		if (typeof value !== 'string' || !value.trim()) {
			missing.push(name);
		} else {
			values[key] = value;
		}
	}

	if (missing.length) {
		throw new Error(`Missing or invalid environment variables:\n - ${missing.join('\n - ')}`);
	}

	return values;
}

export const env = createEnv();
