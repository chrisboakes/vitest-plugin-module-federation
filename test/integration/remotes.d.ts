// Type declarations for the federated remotes used by the integration
// fixture — consumers of the plugin will typically have these already.
declare module 'shop/Button' {
	import type { ComponentType, PropsWithChildren } from 'react';

	const Button: ComponentType<PropsWithChildren<Record<string, unknown>>>;
	export default Button;
}

declare module 'shop/Header' {
	import type { ComponentType, PropsWithChildren } from 'react';

	export const Header: ComponentType<PropsWithChildren>;
	export const HeaderNav: ComponentType<PropsWithChildren>;
}

declare module 'checkout/formatPrice' {
	const formatPrice: (amount: number) => string;
	export default formatPrice;
}

declare module 'checkout/config' {
	export const currency: string;
}
