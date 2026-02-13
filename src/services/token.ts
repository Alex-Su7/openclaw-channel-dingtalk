import { retryWithBackoff } from '../../utils';
import type { DingTalkConfig, Logger, TokenInfo } from '../types';
import { DINGTALK_API, httpPost } from './http';

interface TokenCache {
    accessToken: string;
    expiry: number;
}

const accessTokenCache = new Map<string, TokenCache>();

// Get Access Token with retry logic - uses clientId-based cache for multi-account support
export async function getAccessToken(config: DingTalkConfig, log?: Logger): Promise<string> {
    const cacheKey = config.clientId;
    const now = Date.now();
    const cached = accessTokenCache.get(cacheKey);

    if (cached && cached.expiry > now + 60000) {
        return cached.accessToken;
    }

    const token = await retryWithBackoff(
        async () => {
            const response = await httpPost<TokenInfo>(`${DINGTALK_API}/v1.0/oauth2/accessToken`, {
                appKey: config.clientId,
                appSecret: config.clientSecret,
            });

            accessTokenCache.set(cacheKey, {
                accessToken: response.data.accessToken,
                expiry: now + response.data.expireIn * 1000,
            });

            return response.data.accessToken;
        },
        { maxRetries: 3, log }
    );

    return token;
}
