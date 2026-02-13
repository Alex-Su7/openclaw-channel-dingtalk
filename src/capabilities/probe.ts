import type { DingTalkConfig, Logger } from '../types';
import { getAccessToken } from '../services/token';
import { DINGTALK_API, httpRequest, isAxiosError } from '../services/http';
import { CAPABILITY_REGISTRY, CapabilityKey, type CapabilityDefinition } from './registry';

const CAPABILITY_PROBE_TTL_MS = 10 * 60 * 1000;

export type CapabilityProbeStatus = 'available' | 'unavailable' | 'unknown';

export interface CapabilityProbeResult {
    key: CapabilityKey;
    endpoint: string;
    method: CapabilityDefinition['method'];
    humanReadableHint: string;
    status: CapabilityProbeStatus;
    httpStatus?: number;
    detail?: string;
    probedAt: string;
}

export type CapabilityProbeReport = Record<CapabilityKey, CapabilityProbeResult>;

interface CachedCapabilityProbe {
    expiresAt: number;
    report: CapabilityProbeReport;
}

const capabilityProbeCache = new Map<string, CachedCapabilityProbe>();

function nowIso(): string {
    return new Date().toISOString();
}

function createBaseResult(definition: CapabilityDefinition): CapabilityProbeResult {
    return {
        key: definition.key,
        endpoint: definition.endpoint,
        method: definition.method,
        humanReadableHint: definition.humanReadableHint,
        status: 'unknown',
        probedAt: nowIso(),
    };
}

function classifyStatus(httpStatus: number): CapabilityProbeStatus {
    if ((httpStatus >= 200 && httpStatus < 300) || httpStatus === 400 || httpStatus === 422) {
        return 'available';
    }

    if (httpStatus === 403 || httpStatus === 404 || httpStatus === 405) {
        return 'unavailable';
    }

    if (httpStatus === 401) {
        return 'unknown';
    }

    return 'unknown';
}

function buildUnavailableReportForTokenError(
    detail: string,
    definitions: Array<CapabilityDefinition>
): CapabilityProbeReport {
    const report = {} as CapabilityProbeReport;

    for (const definition of definitions) {
        report[definition.key] = {
            ...createBaseResult(definition),
            status: 'unknown',
            detail,
        };
    }

    return report;
}

export async function probeCapabilities(config: DingTalkConfig, log?: Logger): Promise<CapabilityProbeReport> {
    const cacheKey = config.clientId;
    const cached = capabilityProbeCache.get(cacheKey);
    const now = Date.now();

    if (cached && cached.expiresAt > now) {
        return cached.report;
    }

    const definitions = Object.values(CAPABILITY_REGISTRY);
    let token: string;

    try {
        token = await getAccessToken(config, log);
    } catch (error: unknown) {
        const detail = error instanceof Error ? error.message : String(error);
        log?.warn?.(`[DingTalk][Capabilities] Failed to acquire token for capability probing: ${detail}`);

        const report = buildUnavailableReportForTokenError(detail, definitions);
        capabilityProbeCache.set(cacheKey, { report, expiresAt: now + CAPABILITY_PROBE_TTL_MS });
        return report;
    }

    const report = {} as CapabilityProbeReport;

    for (const definition of definitions) {
        const result = createBaseResult(definition);

        try {
            const response = await httpRequest({
                url: `${DINGTALK_API}${definition.endpoint}`,
                method: definition.method,
                data: definition.method === 'POST' || definition.method === 'PUT' ? {} : undefined,
                headers: {
                    'x-acs-dingtalk-access-token': token,
                    'Content-Type': 'application/json',
                },
                validateStatus: () => true,
            });

            result.httpStatus = response.status;
            result.status = classifyStatus(response.status);
            report[definition.key] = result;
        } catch (error: unknown) {
            if (isAxiosError(error)) {
                result.httpStatus = error.response?.status;
                result.detail = error.message;
            } else {
                result.detail = error instanceof Error ? error.message : String(error);
            }

            result.status = 'unknown';
            report[definition.key] = result;
            log?.warn?.(
                `[DingTalk][Capabilities] Probe failed for ${definition.key} ${definition.method} ${definition.endpoint}: ${result.detail}`
            );
        }
    }

    capabilityProbeCache.set(cacheKey, {
        report,
        expiresAt: now + CAPABILITY_PROBE_TTL_MS,
    });

    return report;
}
