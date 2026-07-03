import { describe, expect, it } from 'vitest';

import { generateMockModule, mockTestId } from '../src/codegen';
import type { MockContext } from '../src/options';

const context = (specifier: string): MockContext => {
	const [remote = '', ...rest] = specifier.split('/');
	return { remote, modulePath: rest.join('/'), specifier };
};

describe('mockTestId', () => {
	it('slugifies remote and module path', () => {
		expect(mockTestId(context('shop/Button'))).toBe('mock-shop-button');
		expect(mockTestId(context('apps_home/user-profile/Card'))).toBe(
			'mock-apps-home-user-profile-card',
		);
	});
});

describe('generateMockModule', () => {
	const defaults = { defaultMock: 'react-component' as const, mocks: {} };

	it('generates a react component with default and heuristic named exports', () => {
		const code = generateMockModule(context('shop/Button'), defaults);
		expect(code).toContain(`'data-testid': "mock-shop-button"`);
		expect(code).toContain('export default MockComponent;');
		expect(code).toContain('export const Button = MockComponent;');
	});

	it('pascal-cases kebab and camel module paths for the named export', () => {
		expect(generateMockModule(context('shop/user-profile'), defaults)).toContain(
			'export const UserProfile = MockComponent;',
		);
		expect(generateMockModule(context('shop/formatPrice'), defaults)).toContain(
			'export const FormatPrice = MockComponent;',
		);
	});

	it('uses only the last path segment for nested modules', () => {
		const code = generateMockModule(context('shop/components/Card'), defaults);
		expect(code).toContain('export const Card = MockComponent;');
	});

	it('adds configured named exports without duplicating the heuristic one', () => {
		const code = generateMockModule(context('shop/Header'), {
			...defaults,
			mocks: { 'shop/Header': { namedExports: ['Header', 'HeaderNav'] } },
		});
		expect(code.match(/export const Header = MockComponent;/g)).toHaveLength(1);
		expect(code).toContain('export const HeaderNav = MockComponent;');
	});

	it('skips named exports that are not valid identifiers', () => {
		const code = generateMockModule(context('shop/Widget'), {
			...defaults,
			mocks: { 'shop/Widget': { namedExports: ['ok', 'not-valid', 'default'] } },
		});
		expect(code).toContain('export const ok = MockComponent;');
		expect(code).not.toContain('not-valid =');
		expect(code).not.toContain('export const default');
	});

	it('generates an empty mock when configured', () => {
		const code = generateMockModule(context('shop/utils'), {
			defaultMock: 'empty',
			mocks: {},
		});
		expect(code).toContain('export default {};');
		expect(code).not.toContain('react');
	});

	it('serves inline string overrides verbatim', () => {
		const source = `export const currency = 'GBP';`;
		const code = generateMockModule(context('checkout/config'), {
			...defaults,
			mocks: { 'checkout/config': source },
		});
		expect(code).toBe(source);
	});

	it('delegates to a custom defaultMock function', () => {
		const code = generateMockModule(context('shop/Button'), {
			defaultMock: ({ remote, modulePath }) =>
				`export default '${remote}:${modulePath}';`,
			mocks: {},
		});
		expect(code).toBe(`export default 'shop:Button';`);
	});
});
