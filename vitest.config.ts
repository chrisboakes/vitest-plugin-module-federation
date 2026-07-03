import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

import { moduleFederationMock } from './src/index';

export default defineConfig({
	plugins: [
		react(),
		// Dogfood the plugin for the integration tests in test/integration.
		moduleFederationMock({
			remotes: ['shop', 'checkout'],
			mocks: {
				'checkout/formatPrice': { file: './test/integration/mocks/formatPrice.ts' },
				'checkout/config': `export const currency = 'GBP';`,
				'shop/Header': { namedExports: ['HeaderNav'] },
			},
		}),
	],
	test: {
		globals: true,
		environment: 'jsdom',
	},
});
