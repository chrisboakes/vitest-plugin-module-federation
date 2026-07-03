// A typical Module Federation consumer component: it imports components and
// utilities from two different remotes that only exist at runtime.
import { currency } from 'checkout/config';
import formatPrice from 'checkout/formatPrice';
import Button from 'shop/Button';
import { Header, HeaderNav } from 'shop/Header';

export const Basket = ({ total }: { total: number }) => (
	<main>
		<Header />
		<HeaderNav />
		<p>
			Total ({currency}): {formatPrice(total)}
		</p>
		<Button aria-label="checkout">Go to checkout</Button>
	</main>
);
