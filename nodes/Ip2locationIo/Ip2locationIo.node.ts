import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { ipGeolocationDescription } from './resources/ipGeolocation';
import { domainWhoisDescription } from './resources/domainWhois';
import { hostedDomainDescription } from './resources/hostedDomain';

export class Ip2locationIo implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'IP2Location.io',
		name: 'ip2locationIo',
		icon: {
			light: 'file:../../icons/ip2locationio.svg',
			dark: 'file:../../icons/ip2locationio.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Look up IP geolocation, domain WHOIS and hosted domains with IP2Location.io',
		defaults: {
			name: 'IP2Location.io',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'ip2locationIoApi',
				required: true,
			},
		],
		requestDefaults: {
			headers: {
				Accept: 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Domain WHOIS',
						value: 'domainWhois',
					},
					{
						name: 'Hosted Domain',
						value: 'hostedDomain',
					},
					{
						name: 'IP Geolocation',
						value: 'ipGeolocation',
					},
				],
				default: 'ipGeolocation',
			},
			...ipGeolocationDescription,
			...domainWhoisDescription,
			...hostedDomainDescription,
		],
	};
}
