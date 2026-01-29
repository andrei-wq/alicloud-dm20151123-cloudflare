/**
 * OpenApi replacement for Cloudflare Workers using fetch API
 * This replaces @alicloud/openapi-core which requires Node.js
 */

import * as $dara from '@darabonba/typescript';

export interface Config {
  accessKeyId: string;
  accessKeySecret: string;
  regionId?: string;
  endpoint?: string;
  [key: string]: any;
}

export class OpenApi {
  protected _accessKeyId: string;
  protected _accessKeySecret: string;
  protected _regionId: string;
  protected _endpoint: string;
  protected _endpointRule: string = "";
  protected _network: string = "";
  protected _suffix: string = "";
  protected _endpointMap: any = {};

  constructor(config: Config) {
    this._accessKeyId = config.accessKeyId;
    this._accessKeySecret = config.accessKeySecret;
    this._regionId = config.regionId || 'ap-southeast-1';
    this._endpoint = config.endpoint || `dm.${this._regionId}.aliyuncs.com`;
  }

  /**
   * Get endpoint for a service
   */
  protected getEndpoint(
    service: string,
    regionId: string,
    endpointRule: string,
    network: string,
    suffix: string,
    endpointMap: any,
    endpoint: string
  ): string {
    if (endpoint) {
      return endpoint;
    }
    return `${service}.${regionId}.aliyuncs.com`;
  }

  /**
   * Check config
   */
  protected checkConfig(config: Config): void {
    if (!config.accessKeyId) {
      throw new Error('accessKeyId is required');
    }
    if (!config.accessKeySecret) {
      throw new Error('accessKeySecret is required');
    }
  }

  /**
   * Make HTTP request using fetch API
   */
  protected async doRequest(
    request: $dara.Request,
    runtime: $dara.RuntimeOptions
  ): Promise<$dara.Response> {
    const url = `${request.protocol?.toLowerCase() || 'https'}://${request.headers.host}${request.pathname}`;

    const headers: HeadersInit = {};
    for (const [key, value] of Object.entries(request.headers)) {
      headers[key] = String(value);
    }

    const response = await fetch(url, {
      method: request.method,
      headers,
      body: request.body as any,
    });

    const responseBody = new ResponseBodyWrapper(response);

    const result: $dara.Response = {
      statusCode: response.status,
      headers: response.headers as any,
      body: responseBody as any,
    };

    return result;
  }
}

/**
 * Wrapper for fetch Response body to make it compatible with @darabonba/typescript
 */
class ResponseBodyWrapper {
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private body: ReadableStream<Uint8Array>;

  constructor(private response: Response) {
    this.body = response.body as ReadableStream<Uint8Array>;
  }

  async getReader(): Promise<{ read(): Promise<{ done: boolean; value?: Uint8Array }> }> {
    if (!this.reader) {
      this.reader = this.body.getReader();
    }

    return {
      read: async () => {
        const result = await this.reader!.read();
        return result;
      }
    };
  }
}

export namespace OpenApiUtil {
  export function getDateUTCString(): string {
    return new Date().toUTCString();
  }

  export function getUserAgent(suffix: string): string {
    return `AlibabaCloud (${process.platform || 'Cloudflare Workers'})`;
  }

  export function convert(src: any, target: any): void {
    Object.assign(target, src);
  }

  export function arrayToStringWithSpecifiedStyle(
    array: any[],
    style: string,
    prefix: string
  ): string {
    return JSON.stringify(array);
  }
}

export default OpenApi;
