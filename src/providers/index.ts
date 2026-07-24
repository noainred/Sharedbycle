import type { FetchResult, ProviderInfo } from '../types';
import { fetchDemo } from './demo';
import { fetchGbfs } from './gbfs';

/** 한 업체의 차량 목록을 가져온다. 실패해도 reject 하지 않고 error 필드로 전달한다. */
export async function fetchProvider(provider: ProviderInfo): Promise<FetchResult> {
  switch (provider.mode) {
    case 'gbfs':
      return fetchGbfs(provider);
    case 'demo':
      return fetchDemo(provider);
  }
}

/** 모든 업체를 병렬 조회한다 */
export async function fetchAll(providers: ProviderInfo[]): Promise<FetchResult[]> {
  return Promise.all(providers.map(fetchProvider));
}
