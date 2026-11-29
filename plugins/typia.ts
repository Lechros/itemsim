import path from 'node:path';
import { TtscCompiler, type ITtscCompilerTransformation } from 'ttsc';
import { normalizePath, type Plugin } from 'vite';
import project from '../tsconfig.typia.json' with { type: 'json' };

// Compile the validators once per source change instead of validating the whole
// compiler cache for every module in Vite's dependency scan and transform hooks.
export function typia(): Plugin {
	const root = process.cwd();
	const entries = project.include.map((file) => normalizePath(file.replace('${configDir}', root)));
	const compiler = new TtscCompiler({ cwd: root, tsconfig: 'tsconfig.typia.json' });
	let pending: Promise<ITtscCompilerTransformation.ISuccess> | undefined;
	let imports: string[] = [];

	function compile() {
		return (pending ??= compiler.transformAsync().then((result) => {
			if (result.type === 'exception') throw result.error;
			if (result.type === 'failure') {
				throw new Error(result.diagnostics.map((diagnostic) => diagnostic.messageText).join('\n'));
			}
			return result;
		}));
	}

	return {
		name: 'itemsim-typia',
		enforce: 'pre',
		async config() {
			const result = await compile();
			imports = [
				...new Set(
					Object.values(result.typescript).flatMap((source) =>
						[...source.matchAll(/from\s+["'](typia\/lib\/internal\/[^"']+)["']/g)].map(
							(match) => match[1]
						)
					)
				)
			];
		},
		configEnvironment() {
			return { optimizeDeps: { include: imports } };
		},
		watchChange() {
			pending = undefined;
		},
		configureServer(server) {
			// Type-only dependencies must invalidate validators too, not just their runtime imports.
			const invalidate = () => {
				pending = undefined;
			};
			server.watcher.on('change', invalidate);
			server.watcher.on('add', invalidate);
			server.watcher.on('unlink', invalidate);
			server.httpServer?.once('close', () => {
				server.watcher.off('change', invalidate);
				server.watcher.off('add', invalidate);
				server.watcher.off('unlink', invalidate);
			});
		},
		hotUpdate({ modules }) {
			pending = undefined;
			const affected = new Set(modules);
			for (const entry of entries) {
				for (const module of this.environment.moduleGraph.getModulesByFile(entry) ?? []) {
					this.environment.moduleGraph.invalidateModule(module);
					affected.add(module);
				}
			}
			return [...affected];
		},
		async transform(_source, id) {
			const file = normalizePath(id.split('?')[0]);
			if (!entries.includes(file) || /[?&](raw|url)(?:&|$)/.test(id)) return;
			let current;
			let result;
			do {
				current = compile();
				result = await current;
			} while (current !== pending);
			const key = normalizePath(path.relative(root, file));
			const code = result.typescript[key];
			if (code === undefined) this.error(`typia did not transform ${key}`);
			for (const input of Object.keys(result.graph?.edges ?? {})) {
				this.addWatchFile(path.resolve(root, input));
			}
			return { code, map: result.sourceMaps?.[key] ?? null };
		}
	};
}
