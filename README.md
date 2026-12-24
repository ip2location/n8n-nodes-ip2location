# n8n-nodes-ip2location

This is the official n8n community node for [IP2Location.io](https://www.ip2location.io/). It lets you look up IP geolocation, domain WHOIS records and the domains hosted on an IP address from your n8n workflows. The node can also be used as a tool by the n8n AI Agent.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)
[Credentials](#credentials)
[Operations](#operations)
[Example workflow](#example-workflow)
[Plan limits](#plan-limits)
[Compatibility](#compatibility)
[Support](#support)
[License](#license)

## Installation

### From the nodes panel (after verification)

Once n8n has verified this node, you can install it directly in n8n:

1. Open a workflow and select **+** to open the nodes panel.
2. Search for **IP2Location.io**.
3. Select the node and choose **Install**.

Verified community nodes can be installed this way on n8n Cloud and on self-hosted instances that have verified community nodes enabled.

### From npm (self-hosted n8n)

On a self-hosted instance, you can install any community node from npm:

1. Go to **Settings** > **Community Nodes**.
2. Select **Install**.
3. Enter `@ip2location/n8n-nodes-ip2location` as the npm package name.
4. Agree to the risks and select **Install**.

See the n8n documentation on [installing community nodes](https://docs.n8n.io/integrations/community-nodes/installation/) for other installation methods.

## Credentials

The node needs an IP2Location.io API key.

1. Sign up for a free account at [https://www.ip2location.io/sign-up](https://www.ip2location.io/sign-up). The Free Plan includes 50,000 lookups per month.
2. Copy your API key from the IP2Location.io dashboard.
3. In n8n, create a new **IP2Location.io API** credential and paste the key into the **API Key** field.
4. Select **Test** to check the key. n8n sends the key as `Authorization: Bearer <key>` in the request header, so the key never appears in the URL.

The same key works for all three operations: IP Geolocation, Domain WHOIS and Hosted Domains.

## Operations

### IP Geolocation: Get

Returns the geolocation and network data of an IP address. Calls `GET https://api.ip2location.io/`.

| Parameter | Required | Description |
| --- | --- | --- |
| IP Address | No | IPv4 or IPv6 address to look up. If left empty, the IP address of the n8n server is looked up. |
| Language | No | Language for the continent, country, region and city names. Available on the Plus plan and higher. |
| Output | No | Raw (default), Simplified or Selected Fields. |

Example output (fields depend on your plan):

```json
{
  "ip": "8.8.8.8",
  "country_code": "US",
  "country_name": "United States of America",
  "region_name": "California",
  "city_name": "Mountain View",
  "latitude": 37.38605,
  "longitude": -122.08385,
  "zip_code": "94043",
  "time_zone": "-08:00",
  "asn": "15169",
  "as": "Google LLC",
  "is_proxy": false
}
```

With **Simplified**, the output keeps these fields: `ip`, `country_code`, `country_name`, `region_name`, `city_name`, `latitude`, `longitude`, `time_zone`, `asn` and `as`.

### Domain WHOIS: Get

Returns the WHOIS record of a domain name. Calls `GET https://api.ip2whois.com/v2`.

| Parameter | Required | Description |
| --- | --- | --- |
| Domain | Yes | Domain name to look up, for example `example.com`. |
| Output | No | Raw (default), Simplified or Selected Fields. |

Example output (shortened):

```json
{
  "domain": "locaproxy.com",
  "domain_id": "1710914405_DOMAIN_COM-VRSN",
  "status": "clientTransferProhibited https://icann.org/epp#clientTransferProhibited",
  "create_date": "2012-04-03T02:34:32Z",
  "update_date": "2021-12-03T02:54:57Z",
  "expire_date": "2024-04-03T02:34:32Z",
  "domain_age": 3863,
  "whois_server": "whois.godaddy.com",
  "registrar": {
    "iana_id": "146",
    "name": "GoDaddy.com, LLC",
    "url": "https://www.godaddy.com"
  },
  "registrant": {
    "name": "Registration Private",
    "organization": "Domains By Proxy, LLC",
    "city": "Tempe",
    "region": "Arizona",
    "country": "US"
  },
  "nameservers": ["vera.ns.cloudflare.com", "walt.ns.cloudflare.com"]
}
```

With **Simplified**, the output keeps `domain`, `registrar`, `create_date`, `update_date`, `expire_date`, `domain_age`, `registrant_organization`, `registrant_country`, `nameservers` and `status`.

### Hosted Domain: Get Many

Returns the domain names hosted on an IP address. Calls `GET https://domains.ip2whois.com/domains`.

| Parameter | Required | Description |
| --- | --- | --- |
| IP Address | Yes | IPv4 or IPv6 address to look up. |
| Page | No | Page of results to return. Defaults to 1. Use the `total_pages` value in the response to see how many pages there are. |

Example output:

```json
{
  "ip": "8.8.8.8",
  "total_domains": 3857,
  "page": 1,
  "per_page": 100,
  "total_pages": 39,
  "domains": [
    "000180.top",
    "00100tet.xyz",
    "001hash.vip"
  ]
}
```

The number of domains per page depends on your plan: 1 on Free, 5 on Starter, 20 on Plus and 100 on Security.

## Example workflow

Look up the location of an IP address on a schedule:

1. Add a **Schedule Trigger** node.
2. Add the **IP2Location.io** node and connect it to the trigger.
3. Select your **IP2Location.io API** credential.
4. Set **Resource** to **IP Geolocation** and **Operation** to **Get**.
5. Enter an IP address, for example `8.8.8.8`, or leave it empty to look up the n8n server.
6. Execute the workflow. The output contains the geolocation data.

You can import this workflow into n8n:

```json
{
  "name": "IP2Location.io IP geolocation lookup",
  "nodes": [
    {
      "parameters": {},
      "id": "6f1f4a52-0d8e-4a53-9a53-6a6a3c1a0b11",
      "name": "Schedule Trigger",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1.2,
      "position": [0, 0]
    },
    {
      "parameters": {
        "resource": "ipGeolocation",
        "operation": "get",
        "ip": "8.8.8.8"
      },
      "id": "a2c9d3e4-5b6f-4c7d-8e9f-0a1b2c3d4e5f",
      "name": "IP2Location.io",
      "type": "@ip2location/n8n-nodes-ip2location.ip2locationIo",
      "typeVersion": 1,
      "position": [220, 0]
    }
  ],
  "connections": {
    "Schedule Trigger": {
      "main": [
        [
          {
            "node": "IP2Location.io",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}
```

To use the node as a tool, connect it to an **AI Agent** node as a tool. Set **Output** to **Simplified** or **Selected Fields** to keep the tool response short.

## Plan limits

The fields returned by IP Geolocation depend on your IP2Location.io plan.

- VPN detection in `is_proxy` needs the Plus plan or higher.
- The `proxy.*` fields, such as `proxy.proxy_type`, `proxy.is_vpn` and `proxy.threat`, need the Security plan.
- The **Language** parameter needs the Plus plan or higher. On the Free or Starter plan, the API returns an error saying translation is not available with your plan.

See the [IP Geolocation API documentation](https://www.ip2location.io/ip2location-documentation), the [Domain WHOIS API documentation](https://www.ip2location.io/ip2whois-documentation) and the [Hosted Domain API documentation](https://www.ip2location.io/ip2whois-domains-documentation) for the full field lists.

## Compatibility

The node is built with the official n8n node CLI and uses the declarative node style. It has no runtime dependencies.

## Support

For questions about the node or the API, contact IP2Location at [support@ip2location.com](mailto:support@ip2location.com) or open an issue on [GitHub](https://github.com/ip2location/n8n-nodes-ip2location/issues).

## License

[MIT](LICENSE.md)
