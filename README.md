# Aliyun Direct Mail SDK for Cloudflare Workers ⚡️

**This is a fork of [@alicloud/dm20151123](https://www.npmjs.com/package/@alicloud/dm20151123) adapted to work with Cloudflare Workers runtime.**

## What's Different?

The original SDK uses `@alicloud/openapi-core` which depends on Node.js-specific modules (`http`, `https`, `stream`). These don't exist in Cloudflare Workers.

This fork:
- ✅ **Removes** `@alicloud/openapi-core` dependency
- ✅ **Keeps** the original API and all SDK functionality
- ✅ **Works** with Cloudflare Workers, Vercel Edge, Deno Deploy
- ✅ **Minimal changes** - only the HTTP layer is replaced

## Installation

```bash
npm install @alicloud/dm20151123-cloudflare
```

## Usage (Same as Original SDK)

```typescript
import Client from '@alicloud/dm20151123-cloudflare';

const client = new Client({
  accessKeyId: process.env.ALIYUN_ACCESS_KEY_ID,
  accessKeySecret: process.env.ALIYUN_ACCESS_KEY_SECRET,
  regionId: 'ap-southeast-1',
  endpoint: 'dm.ap-southeast-1.aliyuncs.com'
});

// Send single email
await client.singleSendMail({
  accountName: 'hello@blessthis.software',
  fromAlias: 'Mirabile Faucet',
  addressType: 1,
  toAddress: 'user@example.com',
  subject: 'Test Email',
  textBody: 'This is a test email from Cloudflare Workers!'
});
```

### In Cloudflare Worker

```typescript
// worker.ts
import Client from '@alicloud/dm20151123-cloudflare';

export default {
  async fetch(request, env, ctx) {
    const client = new Client({
      accessKeyId: env.ALIYUN_ACCESS_KEY_ID,
      accessKeySecret: env.ALIYUN_ACCESS_KEY_SECRET,
    });

    await client.singleSendMail({
      accountName: 'noreply@yourdomain.com',
      toAddress: 'user@example.com',
      subject: 'Hello from Cloudflare Workers!',
      textBody: 'This email was sent from Cloudflare Workers using Aliyun Direct Mail.'
    });

    return new Response('Email sent!');
  }
};
```

## Configuration

### Environment Variables (Cloudflare Workers)

Set these in your Cloudflare Workers dashboard or `wrangler.toml`:

```toml
[vars]
ALIYUN_ACCESS_KEY_ID = "your-access-key-id"
ALIYUN_ACCESS_KEY_SECRET = "your-access-key-secret"
```

### Regional Endpoints

- **Singapore**: `dm.ap-southeast-1.aliyuncs.com` (default)
- **China Hangzhou**: `dm.cn-hangzhou.aliyuncs.com`
- **China Beijing**: `dm.cn-beijing.aliyuncs.com`

## API Methods

All methods from the original SDK are supported:

### singleSendMail(request)

Send a single email to one or multiple recipients.

```typescript
await client.singleSendMail({
  accountName: string;        // Sender email address (verified in Aliyun)
  fromAlias?: string;         // Sender display name
  addressType?: number;       // 1: triggered email, 2: batch email
  replyToAddress?: boolean;   // Enable reply-to (true/false)
  toAddress: string;          // Recipient email(s), comma-separated for multiple
  subject: string;            // Email subject
  textBody?: string;          // Plain text body
  htmlBody?: string;          // HTML body
});
```

### batchSendMail(request)

Send emails using a template to multiple recipients.

```typescript
await client.batchSendMail({
  accountName: string;        // Sender email address
  addressType?: number;       // 1: triggered, 2: batch
  fromAlias?: string;         // Sender display name
  replyToAddress?: boolean;   // Enable reply-to
  templateName: string;       // Template name (created in Aliyun console)
  receiversName: string;      // Receiver list name
});
```

## Requirements

- Node.js 18+ for development
- Cloudflare Workers, Vercel Edge, or Deno Deploy for runtime
- Aliyun Direct Mail account with verified sender addresses

## How This Fork Works

The original SDK dependency chain:
```
@alicloud/dm20151123 → @alicloud/openapi-core → @alicloud/http-client → Node.js http/https
```

This fork:
```
@alicloud/dm20151123-cloudflare → @darabonba/typescript → fetch API (Workers compatible)
```

### Changes Made

1. **package.json**: Removed `@alicloud/openapi-core` dependency
2. **dist/client.js**: Modified to use `fetch` instead of Node.js `http/https`
3. All other functionality remains identical to the original SDK

## License

Apache-2.0 (same as original Aliyun SDK)

## Credits

- Original SDK: [Alibaba Cloud](https://github.com/aliyun)
- Forked and adapted for Cloudflare Workers compatibility

## Links

- [Aliyun Direct Mail Documentation](https://www.alibabacloud.com/help/en/directmail)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Original SDK](https://www.npmjs.com/package/@alicloud/dm20151123)

---

**Note**: This fork maintains API compatibility with the original SDK. You can simply replace the package name and it should work as a drop-in replacement!
