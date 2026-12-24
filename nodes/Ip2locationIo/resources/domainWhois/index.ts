import type { INodeProperties } from 'n8n-workflow';
import { handleApiError, outputParameter, shapeOutput } from '../../shared/output';

const showOnlyForDomainWhoisGet = {
	resource: ['domainWhois'],
	operation: ['get'],
};

const simplifiedFields = {
	domain: 'domain',
	registrar: 'registrar.name',
	create_date: 'create_date',
	update_date: 'update_date',
	expire_date: 'expire_date',
	domain_age: 'domain_age',
	registrant_organization: 'registrant.organization',
	registrant_country: 'registrant.country',
	nameservers: 'nameservers',
	status: 'status',
};

const selectableFields = [
	{ name: 'Admin', value: 'admin' },
	{ name: 'Billing', value: 'billing' },
	{ name: 'Create Date', value: 'create_date' },
	{ name: 'Domain', value: 'domain' },
	{ name: 'Domain Age', value: 'domain_age' },
	{ name: 'Domain ID', value: 'domain_id' },
	{ name: 'Expire Date', value: 'expire_date' },
	{ name: 'Nameservers', value: 'nameservers' },
	{ name: 'Registrant', value: 'registrant' },
	{ name: 'Registrar', value: 'registrar' },
	{ name: 'Status', value: 'status' },
	{ name: 'Tech', value: 'tech' },
	{ name: 'Update Date', value: 'update_date' },
	{ name: 'WHOIS Server', value: 'whois_server' },
];

export const domainWhoisDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['domainWhois'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get domain WHOIS',
				description: 'Get the WHOIS record of a domain name',
				routing: {
					request: {
						method: 'GET',
						url: 'https://api.ip2whois.com/v2',
						ignoreHttpStatusErrors: true,
					},
					output: {
						postReceive: [handleApiError, shapeOutput(simplifiedFields)],
					},
				},
			},
		],
		default: 'get',
	},
	{
		displayName: 'Domain',
		name: 'domain',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. example.com',
		description: 'Domain name to look up',
		displayOptions: {
			show: showOnlyForDomainWhoisGet,
		},
		routing: {
			send: {
				type: 'query',
				property: 'domain',
			},
		},
	},
	...outputParameter(
		showOnlyForDomainWhoisGet,
		selectableFields,
		'Return a short list of the most useful fields, with nested fields flattened',
	),
];
