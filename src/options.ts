export interface MockContext {
	/** The remote name, e.g. `shop` in `shop/Button`. */
	remote: string;
	/** The path within the remote, e.g. `Button` in `shop/Button`. */
	modulePath: string;
	/** The full import specifier, e.g. `shop/Button`. */
	specifier: string;
}

export type DefaultMock =
	| 'react-component'
	| 'empty'
	| ((context: MockContext) => string);

export type MockOverride =
	/** Inline module source code, served verbatim. */
	| string
	/** Redirect the import to a real file on disk (relative to the Vite root). */
	| { file: string }
	/** Use the default mock, but add these named exports. */
	| { namedExports: string[] };

/**
 * The subset of a Module Federation config this plugin reads. Compatible with
 * the `moduleFederation` option of @module-federation/enhanced, webpack's
 * ModuleFederationPlugin, and @originjs/vite-plugin-federation.
 */
export interface FederationConfigLike {
	remotes?: Record<string, unknown>;
}

export interface ModuleFederationMockOptions {
	/**
	 * Remote names to intercept (`['shop']` matches `shop/*`), or a RegExp
	 * tested against the full import specifier.
	 */
	remotes?: string[] | RegExp;
	/** Derive remote names from the `remotes` keys of a federation config. */
	federationConfig?: FederationConfigLike;
	/** Mock generated for matched modules without an override. @default 'react-component' */
	defaultMock?: DefaultMock;
	/** Per-specifier overrides, keyed by full specifier (e.g. `shop/Button`). */
	mocks?: Record<string, MockOverride>;
}

export interface NormalizedOptions {
	remoteNames: string[];
	remotePattern: RegExp | null;
	defaultMock: DefaultMock;
	mocks: Record<string, MockOverride>;
}

export function normalizeOptions(
	options: ModuleFederationMockOptions,
): NormalizedOptions {
	const remoteNames = new Set<string>();
	let remotePattern: RegExp | null = null;

	if (options.remotes instanceof RegExp) {
		remotePattern = options.remotes;
	} else if (Array.isArray(options.remotes)) {
		for (const name of options.remotes) remoteNames.add(name);
	}

	for (const name of Object.keys(options.federationConfig?.remotes ?? {})) {
		remoteNames.add(name);
	}

	if (remoteNames.size === 0 && remotePattern === null) {
		throw new Error(
			'[vitest-plugin-module-federation] No remotes configured. ' +
				'Pass `remotes` (string[] or RegExp) or `federationConfig`.',
		);
	}

	return {
		remoteNames: [...remoteNames],
		remotePattern,
		defaultMock: options.defaultMock ?? 'react-component',
		mocks: options.mocks ?? {},
	};
}
