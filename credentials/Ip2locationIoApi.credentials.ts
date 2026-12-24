import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class Ip2locationIoApi implements ICredentialType {
	name = 'ip2locationIoApi';

	displayName = 'IP2Location.io API';

	icon: Icon = {
		light: 'file:../icons/ip2locationio.svg',
		dark: 'file:../icons/ip2locationio.dark.svg',
	};

	documentationUrl = 'https://www.ip2location.io/ip2location-documentation';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description:
				'Your IP2Location.io API key. Get a free key at <a href="https://www.ip2location.io/sign-up">ip2location.io/sign-up</a>.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.ip2location.io',
			url: '/',
			method: 'GET',
			qs: {
				ip: '8.8.8.8',
			},
		},
	};
}
