import path from 'node:path';
import type { Plugin } from 'vite';

import { generateMockModule } from './codegen';
import { createMatcher } from './matcher';
import { normalizeOptions } from './options';
import type { ModuleFederationMockOptions } from './options';

export type {
	DefaultMock,
	FederationConfigLike,
	MockContext,
	MockOverride,
	ModuleFederationMockOptions,
} from './options';

const VIRTUAL_PREFIX = '\0vitest-plugin-module-federation:';

/**
 * Vite/Vitest plugin that intercepts Module Federation remote imports
 * (e.g. `shop/Button`) and serves auto-generated mock modules, so consumer
 * apps can run unit tests without their remotes being available.
 */
export function moduleFederationMock(
	options: ModuleFederationMockOptions,
): Plugin {
	const normalized = normalizeOptions(options);
	const match = createMatcher(normalized);
	let root = process.cwd();

	return {
		name: 'vitest-plugin-module-federation',
		enforce: 'pre',
		configResolved(config) {
			root = config.root;
		},
		resolveId(id) {
			const context = match(id);
			if (!context) return null;

			const override = normalized.mocks[id];
			if (override && typeof override === 'object' && 'file' in override) {
				return path.resolve(root, override.file);
			}

			return VIRTUAL_PREFIX + id;
		},
		load(id) {
			if (!id.startsWith(VIRTUAL_PREFIX)) return null;

			const context = match(id.slice(VIRTUAL_PREFIX.length));
			if (!context) return null;

			return generateMockModule(context, normalized);
		},
	};
}

export default moduleFederationMock;
