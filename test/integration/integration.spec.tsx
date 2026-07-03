// End-to-end proof: a real Vitest run resolving federated imports through the
// plugin (configured in vitest.config.ts) — no vi.mock() calls anywhere.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Basket } from './Basket';

describe('Basket (Module Federation consumer)', () => {
	it('renders auto-mocked remote components with a predictable testid', () => {
		render(<Basket total={9.99} />);
		expect(screen.getByTestId('mock-shop-button')).toBeDefined();
	});

	it('supports extra named exports via the namedExports override', () => {
		render(<Basket total={9.99} />);
		// Header (heuristic export) and HeaderNav (configured export) share the
		// same mock component, so both render the same testid.
		expect(screen.getAllByTestId('mock-shop-header')).toHaveLength(2);
	});

	it('passes props and children through to the mock component', () => {
		render(<Basket total={9.99} />);
		const button = screen.getByTestId('mock-shop-button');
		expect(button.getAttribute('aria-label')).toBe('checkout');
		expect(button.textContent).toBe('Go to checkout');
	});

	it('redirects file overrides to real implementations', () => {
		render(<Basket total={9.99} />);
		expect(screen.getByText(/£9\.99/)).toBeDefined();
	});

	it('serves inline string overrides', () => {
		render(<Basket total={9.99} />);
		expect(screen.getByText(/Total \(GBP\)/)).toBeDefined();
	});
});
