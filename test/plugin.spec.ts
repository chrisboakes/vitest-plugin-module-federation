import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { moduleFederationMock } from '../src/index';

type Hook = (...args: unknown[]) => unknown;

const hooks = (plugin: ReturnType<typeof moduleFederationMock>) => ({
	configResolved: plugin.configResolved as Hook,
	resolveId: plugin.resolveId as Hook,
	load: plugin.load as Hook,
});

describe('moduleFederationMock', () => {
	it('runs before other resolvers', () => {
		expect(moduleFederationMock({ remotes: ['shop'] }).enforce).toBe('pre');
	});

	it('resolves remote imports to virtual ids and loads mock code for them', () => {
		const { resolveId, load } = hooks(
			moduleFederationMock({ remotes: ['shop'] }),
		);

		const virtualId = resolveId('shop/Button');
		expect(virtualId).toBe('\0vitest-plugin-module-federation:shop/Button');

		const code = load(virtualId);
		expect(code).toContain('mock-shop-button');
	});

	it('leaves non-remote imports alone', () => {
		const { resolveId, load } = hooks(
			moduleFederationMock({ remotes: ['shop'] }),
		);
		expect(resolveId('react')).toBeNull();
		expect(resolveId('./local-file')).toBeNull();
		expect(load('/some/real/file.ts')).toBeNull();
	});

	it('resolves file overrides to an absolute path under the vite root', () => {
		const plugin = moduleFederationMock({
			remotes: ['checkout'],
			mocks: { 'checkout/formatPrice': { file: './mocks/formatPrice.ts' } },
		});
		const { configResolved, resolveId } = hooks(plugin);

		configResolved({ root: '/project' });

		expect(resolveId('checkout/formatPrice')).toBe(
			path.resolve('/project', './mocks/formatPrice.ts'),
		);
	});

	it('throws at config time when no remotes are given', () => {
		expect(() => moduleFederationMock({})).toThrow(/No remotes configured/);
	});
});
