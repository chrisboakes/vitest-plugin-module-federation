import { describe, expect, it } from 'vitest';

import { createMatcher } from '../src/matcher';

describe('createMatcher', () => {
	describe('with remote names', () => {
		const match = createMatcher({
			remoteNames: ['shop', 'checkout'],
			remotePattern: null,
		});

		it('matches a remote import and parses its parts', () => {
			expect(match('shop/Button')).toEqual({
				remote: 'shop',
				modulePath: 'Button',
				specifier: 'shop/Button',
			});
		});

		it('matches nested module paths', () => {
			expect(match('checkout/components/PriceTag')).toEqual({
				remote: 'checkout',
				modulePath: 'components/PriceTag',
				specifier: 'checkout/components/PriceTag',
			});
		});

		it('does not match unknown remotes', () => {
			expect(match('react-dom/client')).toBeNull();
		});

		it('does not match the bare remote name', () => {
			expect(match('shop')).toBeNull();
		});

		it('does not match a package whose name merely starts with a remote name', () => {
			expect(match('shopify/Button')).toBeNull();
		});

		it.each(['./shop/Button', '/shop/Button', '\0shop/Button'])(
			'ignores relative, absolute, and virtual ids (%s)',
			(specifier) => {
				expect(match(specifier)).toBeNull();
			},
		);
	});

	describe('with a RegExp', () => {
		const match = createMatcher({
			remoteNames: [],
			remotePattern: /^apps_[a-z]+\//,
		});

		it('matches specifiers against the pattern', () => {
			expect(match('apps_home/Dashboard')).toEqual({
				remote: 'apps_home',
				modulePath: 'Dashboard',
				specifier: 'apps_home/Dashboard',
			});
		});

		it('does not match non-matching specifiers', () => {
			expect(match('lodash/merge')).toBeNull();
		});
	});
});
