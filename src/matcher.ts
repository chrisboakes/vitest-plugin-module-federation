import type { MockContext, NormalizedOptions } from './options';

/**
 * Builds a function that decides whether an import specifier is a federated
 * remote import, returning the parsed context when it is.
 */
export function createMatcher(
	options: Pick<NormalizedOptions, 'remoteNames' | 'remotePattern'>,
): (specifier: string) => MockContext | null {
	return (specifier) => {
		// Relative, absolute, and already-virtual ids can never be remotes.
		if (
			specifier.startsWith('.') ||
			specifier.startsWith('/') ||
			specifier.startsWith('\0')
		) {
			return null;
		}

		const [remote = '', ...rest] = specifier.split('/');
		const modulePath = rest.join('/');

		if (options.remoteNames.includes(remote) && modulePath !== '') {
			return { remote, modulePath, specifier };
		}

		if (options.remotePattern?.test(specifier)) {
			return { remote, modulePath, specifier };
		}

		return null;
	};
}
