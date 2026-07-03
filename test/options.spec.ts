import { describe, expect, it } from 'vitest';

import { normalizeOptions } from '../src/options';

describe('normalizeOptions', () => {
	it('accepts an array of remote names', () => {
		const normalized = normalizeOptions({ remotes: ['shop', 'checkout'] });
		expect(normalized.remoteNames).toEqual(['shop', 'checkout']);
		expect(normalized.remotePattern).toBeNull();
	});

	it('accepts a RegExp', () => {
		const pattern = /^shop\//;
		const normalized = normalizeOptions({ remotes: pattern });
		expect(normalized.remotePattern).toBe(pattern);
		expect(normalized.remoteNames).toEqual([]);
	});

	it('derives remote names from a federation config', () => {
		const normalized = normalizeOptions({
			federationConfig: {
				remotes: {
					shop: 'shop@http://localhost:3001/mf-manifest.json',
					checkout: 'checkout@http://localhost:3002/mf-manifest.json',
				},
			},
		});
		expect(normalized.remoteNames).toEqual(['shop', 'checkout']);
	});

	it('merges and dedupes explicit remotes with federation config remotes', () => {
		const normalized = normalizeOptions({
			remotes: ['shop', 'search'],
			federationConfig: { remotes: { shop: '...', checkout: '...' } },
		});
		expect(normalized.remoteNames.sort()).toEqual([
			'checkout',
			'search',
			'shop',
		]);
	});

	it('defaults to the react-component mock and empty overrides', () => {
		const normalized = normalizeOptions({ remotes: ['shop'] });
		expect(normalized.defaultMock).toBe('react-component');
		expect(normalized.mocks).toEqual({});
	});

	it('throws when no remotes are configured', () => {
		expect(() => normalizeOptions({})).toThrow(/No remotes configured/);
	});
});
