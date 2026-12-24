import type { INodeProperties } from 'n8n-workflow';
import { dropEmptyQueryParameters, handleApiError, outputParameter, shapeOutput } from '../../shared/output';

const showOnlyForIpGeolocationGet = {
	resource: ['ipGeolocation'],
	operation: ['get'],
};

const languages = [
	{ name: 'Arabic', value: 'ar' },
	{ name: 'Czech', value: 'cs' },
	{ name: 'Danish', value: 'da' },
	{ name: 'Dutch', value: 'nl' },
	{ name: 'English', value: 'en' },
	{ name: 'Estonian', value: 'et' },
	{ name: 'Finnish', value: 'fi' },
	{ name: 'French', value: 'fr' },
	{ name: 'German', value: 'de' },
	{ name: 'Irish', value: 'ga' },
	{ name: 'Italian', value: 'it' },
	{ name: 'Japanese', value: 'ja' },
	{ name: 'Korean', value: 'ko' },
	{ name: 'Malay', value: 'ms' },
	{ name: 'Portuguese', value: 'pt' },
	{ name: 'Russian', value: 'ru' },
	{ name: 'Simplified Chinese', value: 'zh-cn' },
	{ name: 'Spanish', value: 'es' },
	{ name: 'Swedish', value: 'sv' },
	{ name: 'Traditional Chinese', value: 'zh-tw' },
	{ name: 'Turkish', value: 'tr' },
	{ name: 'Vietnamese', value: 'vi' },
];

const simplifiedFields = {
	ip: 'ip',
	country_code: 'country_code',
	country_name: 'country_name',
	region_name: 'region_name',
	city_name: 'city_name',
	latitude: 'latitude',
	longitude: 'longitude',
	time_zone: 'time_zone',
	asn: 'asn',
	as: 'as',
};

const selectableFields = [
	{ name: 'AS', value: 'as' },
	{ name: 'ASN', value: 'asn' },
	{ name: 'City Name', value: 'city_name' },
	{ name: 'Continent', value: 'continent' },
	{ name: 'Country', value: 'country' },
	{ name: 'Country Code', value: 'country_code' },
	{ name: 'Country Name', value: 'country_name' },
	{ name: 'District', value: 'district' },
	{ name: 'Fraud Score', value: 'fraud_score' },
	{ name: 'IP', value: 'ip' },
	{ name: 'Is Proxy', value: 'is_proxy' },
	{ name: 'ISP', value: 'isp' },
	{ name: 'Latitude', value: 'latitude' },
	{ name: 'Longitude', value: 'longitude' },
	{ name: 'Proxy', value: 'proxy' },
	{ name: 'Region', value: 'region' },
	{ name: 'Region Name', value: 'region_name' },
	{ name: 'Time Zone', value: 'time_zone' },
	{ name: 'Time Zone Info', value: 'time_zone_info' },
	{ name: 'Usage Type', value: 'usage_type' },
	{ name: 'ZIP Code', value: 'zip_code' },
];

export const ipGeolocationDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['ipGeolocation'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get IP geolocation',
				description: 'Get the geolocation and network data of an IP address',
				routing: {
					request: {
						method: 'GET',
						url: 'https://api.ip2location.io/',
						ignoreHttpStatusErrors: true,
					},
					send: {
						preSend: [dropEmptyQueryParameters],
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
		displayName: 'IP Address',
		name: 'ip',
		type: 'string',
		default: '',
		placeholder: 'e.g. 8.8.8.8',
		description:
			'IPv4 or IPv6 address to look up. Leave empty to look up the IP address of the n8n server.',
		displayOptions: {
			show: showOnlyForIpGeolocationGet,
		},
		routing: {
			send: {
				type: 'query',
				property: 'ip',
			},
		},
	},
	{
		displayName: 'Language',
		name: 'lang',
		type: 'options',
		default: '',
		description:
			'Language for the continent, country, region and city names. Available on the Plus plan and higher.',
		options: [{ name: 'Default (English)', value: '' }, ...languages],
		displayOptions: {
			show: showOnlyForIpGeolocationGet,
		},
		routing: {
			send: {
				type: 'query',
				property: 'lang',
			},
		},
	},
	...outputParameter(
		showOnlyForIpGeolocationGet,
		selectableFields,
		'Return a short list of the most useful fields',
	),
];
