import type {
	IDataObject,
	IExecuteSingleFunctions,
	INodeExecutionData,
	INodeProperties,
	IN8nHttpFullResponse,
	PostReceiveAction,
	PreSendAction,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

type FieldMap = Record<string, string>;

/**
 * Removes query string parameters that were left empty, so optional parameters
 * such as 'ip', 'lang' and 'page' are only sent when the user filled them in.
 */
export const dropEmptyQueryParameters: PreSendAction = async function (
	this: IExecuteSingleFunctions,
	requestOptions,
) {
	const qs = requestOptions.qs as IDataObject | undefined;
	if (qs) {
		for (const key of Object.keys(qs)) {
			const value = qs[key];
			if (value === undefined || value === null || value === '') {
				delete qs[key];
			}
		}
	}
	return requestOptions;
};

function getPath(source: IDataObject, path: string): unknown {
	let current: unknown = source;
	for (const part of path.split('.')) {
		if (current === null || typeof current !== 'object') return undefined;
		current = (current as IDataObject)[part];
	}
	return current;
}

function simplifyItem(item: IDataObject, fields: FieldMap): IDataObject {
	const simplified: IDataObject = {};
	for (const [outputName, path] of Object.entries(fields)) {
		const value = getPath(item, path);
		if (value !== undefined) {
			simplified[outputName] = value as never;
		}
	}
	return simplified;
}

function selectFields(item: IDataObject, fields: string[]): IDataObject {
	const selected: IDataObject = {};
	for (const field of fields) {
		if (item[field] !== undefined) {
			selected[field] = item[field] as never;
		}
	}
	return selected;
}

/**
 * Builds the post-receive step that applies the 'Output' parameter:
 * simplified (a short list of the most useful fields), raw (the full response)
 * or selected fields.
 */
export function shapeOutput(simplifiedFields: FieldMap): PostReceiveAction {
	return async function (
		this: IExecuteSingleFunctions,
		items: INodeExecutionData[],
	): Promise<INodeExecutionData[]> {
		const output = this.getNodeParameter('output', 'raw') as string;

		if (output === 'simplified') {
			return items.map((item) => ({
				json: simplifyItem(item.json, simplifiedFields),
				pairedItem: item.pairedItem,
			}));
		}

		if (output === 'selected') {
			const fields = this.getNodeParameter('fields', []) as string[];
			return items.map((item) => ({
				json: selectFields(item.json, fields),
				pairedItem: item.pairedItem,
			}));
		}

		return items;
	};
}

const ERROR_HINTS: Array<[RegExp, string]> = [
	[/api key/i, 'Check that the API key in the IP2Location.io credential is correct and active.'],
	[/invalid ip/i, "Check the 'IP Address' parameter. Enter a valid IPv4 or IPv6 address."],
	[/invalid domain/i, "Check the 'Domain' parameter. Enter a domain name such as example.com."],
	[/invalid page/i, "Check the 'Page' parameter. Enter a whole number of 1 or higher."],
	[/language|translation/i, "Check the 'Language' parameter. Translation is available on the Plus plan and higher."],
	[/credit|quota/i, 'The query limit of this plan was reached. Check your usage in your IP2Location.io account or upgrade your plan.'],
	[/blocked/i, 'Try again later. If it keeps happening, contact support@ip2location.com.'],
	[/no data/i, 'No record was found for this request. Check that the domain name is spelled correctly.'],
	[/missing parameter/i, 'Fill in the required parameters of the node and check the API key in the IP2Location.io credential.'],
	[/internal/i, 'Try again later. If it keeps happening, contact support@ip2location.com.'],
];

function hintFor(message: string): string {
	for (const [pattern, hint] of ERROR_HINTS) {
		if (pattern.test(message)) return hint;
	}
	return 'Check the node parameters and the API key in the IP2Location.io credential.';
}

/**
 * Turns error responses from the API, which use the shape
 * { "error": { "error_code": ..., "error_message": ... } }, into a clear
 * message for the user.
 */
export const handleApiError: PostReceiveAction = async function (
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const statusCode = response.statusCode ?? 0;
	const body = response.body as IDataObject | undefined;
	const error =
		body && typeof body === 'object' && typeof body.error === 'object' && body.error !== null
			? (body.error as IDataObject)
			: undefined;

	if (statusCode >= 400 || error) {
		const apiMessage =
			typeof error?.error_message === 'string' ? error.error_message : `HTTP status ${statusCode}`;
		const message = apiMessage.replace(/\.\s*$/, '');

		throw new NodeApiError(
			this.getNode(),
			{ error: (error ?? body ?? {}) as never },
			{
				message: `IP2Location.io could not complete the request: ${message}`,
				description: hintFor(apiMessage),
				httpCode: String(statusCode),
			},
		);
	}

	return items;
};

/**
 * The 'Output' parameter with the three modes recommended for nodes that can
 * be used as AI tools.
 */
export function outputParameter(
	show: Record<string, string[]>,
	fields: Array<{ name: string; value: string }>,
	simplifiedDescription: string,
): INodeProperties[] {
	return [
		{
			displayName: 'Output',
			name: 'output',
			type: 'options',
			noDataExpression: true,
			displayOptions: { show },
			options: [
				{
					name: 'Raw',
					value: 'raw',
					description: 'Return every field from the API response',
				},
				{
					name: 'Selected Fields',
					value: 'selected',
					description: 'Return only the fields chosen below',
				},
				{
					name: 'Simplified',
					value: 'simplified',
					description: simplifiedDescription,
				},
			],
			default: 'raw',
			description: 'How much data to include in the output',
		},
		{
			displayName: 'Fields',
			name: 'fields',
			type: 'multiOptions',
			displayOptions: {
				show: {
					...show,
					output: ['selected'],
				},
			},
			options: fields.map((field) => ({ name: field.name, value: field.value })),
			default: [],
			description: 'The fields to include in the output',
		},
	];
}
