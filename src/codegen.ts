import type { MockContext, NormalizedOptions } from './options';

function slugify(value: string): string {
	return value
		.replace(/[^a-zA-Z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.toLowerCase();
}

/** `user-profile` → `UserProfile`, `formatPrice` → `FormatPrice`. */
function pascalCase(value: string): string {
	return value
		.split(/[^a-zA-Z0-9]+/)
		.filter(Boolean)
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join('');
}

const RESERVED_EXPORT_NAMES = new Set(['default', '']);

function heuristicExportName(context: MockContext): string | null {
	const lastSegment = context.modulePath.split('/').pop() ?? '';
	const name = pascalCase(lastSegment);
	if (RESERVED_EXPORT_NAMES.has(name) || /^[0-9]/.test(name)) return null;
	return name;
}

export function mockTestId(context: MockContext): string {
	return `mock-${slugify(context.remote)}-${slugify(context.modulePath)}`;
}

function namedExportLines(names: string[], value: string): string {
	const unique = [...new Set(names)].filter(
		(name) => /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name) && name !== 'default',
	);
	return unique.map((name) => `export const ${name} = ${value};`).join('\n');
}

function reactComponentMock(
	context: MockContext,
	extraNamedExports: string[],
): string {
	const heuristic = heuristicExportName(context);
	const names = heuristic
		? [heuristic, ...extraNamedExports]
		: extraNamedExports;

	return `
import * as React from 'react';

const MockComponent = ({ children, ...props }) =>
	React.createElement(
		'div',
		{ 'data-testid': ${JSON.stringify(mockTestId(context))}, ...props },
		children,
	);

export default MockComponent;
${namedExportLines(names, 'MockComponent')}
`;
}

function emptyMock(extraNamedExports: string[]): string {
	return `
export default {};
${namedExportLines(extraNamedExports, '{}')}
`;
}

/**
 * Generates the source of the virtual mock module for a matched specifier.
 * `{ file: ... }` overrides never reach this — they are redirected in
 * `resolveId` instead.
 */
export function generateMockModule(
	context: MockContext,
	options: Pick<NormalizedOptions, 'defaultMock' | 'mocks'>,
): string {
	const override = options.mocks[context.specifier];

	if (typeof override === 'string') return override;

	const extraNamedExports =
		override && 'namedExports' in override ? override.namedExports : [];

	if (typeof options.defaultMock === 'function') {
		return options.defaultMock(context);
	}

	if (options.defaultMock === 'empty') {
		return emptyMock(extraNamedExports);
	}

	return reactComponentMock(context, extraNamedExports);
}
