import type { INodeProperties } from 'n8n-workflow';
import { dropEmptyQueryParameters, handleApiError } from '../../shared/output';

const showOnlyForHostedDomainGetMany = {
	resource: ['hostedDomain'],
	operation: ['getAll'],
};

export const hostedDomainDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['hostedDomain'],
			},
		},
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many hosted domains',
				description: 'Get the domain names hosted on an IP address',
				routing: {
					request: {
						method: 'GET',
						url: 'https://domains.ip2whois.com/domains',
						ignoreHttpStatusErrors: true,
					},
					send: {
						preSend: [dropEmptyQueryParameters],
					},
					output: {
						postReceive: [handleApiError],
					},
				},
			},
		],
		default: 'getAll',
	},
	{
		displayName: 'IP Address',
		name: 'ip',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. 8.8.8.8',
		description: 'IPv4 or IPv6 address to look up the hosted domains for',
		displayOptions: {
			show: showOnlyForHostedDomainGetMany,
		},
		routing: {
			send: {
				type: 'query',
				property: 'ip',
			},
		},
	},
	{
		displayName: 'Page',
		name: 'page',
		type: 'number',
		default: 1,
		typeOptions: {
			minValue: 1,
		},
		description:
			'Page of results to return. Each page holds 1 to 100 domains, depending on your plan. The response shows the total number of pages in total_pages.',
		displayOptions: {
			show: showOnlyForHostedDomainGetMany,
		},
		routing: {
			send: {
				type: 'query',
				property: 'page',
				value: '={{ $value === 1 ? undefined : $value }}',
			},
		},
	},
];
