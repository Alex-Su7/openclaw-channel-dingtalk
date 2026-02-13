import axios from 'axios';
import type { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';

export const DINGTALK_API = 'https://api.dingtalk.com';

export async function httpRequest<T = unknown>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return axios(config);
}

export async function httpPost<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> {
    return axios.post<T>(url, data, config);
}

export async function httpGet<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return axios.get<T>(url, config);
}

export async function httpPut<T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> {
    return axios.put<T>(url, data, config);
}

export function isAxiosError(error: unknown): error is AxiosError {
    return axios.isAxiosError(error);
}
