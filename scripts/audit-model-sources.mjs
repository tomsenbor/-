import { fileURLToPath } from 'node:url';
import { basename } from 'node:path';
import { isAllowedOfficialSource, modelSources } from '../src/lib/model-sources.mjs';

export async function auditSources(sources = modelSources, { fetchImpl = globalThis.fetch, timeoutMs = 12000 } = {}) {
  return Promise.all(sources.map(async (source) => {
    const manualVerified = source.verificationStatus === 'verified'
      && ['manual', 'cross-checked'].includes(source.verificationMethod)
      && Boolean(source.verifiedAt);
    if (!isAllowedOfficialSource(source.url)) {
      return { id: source.id, url: source.url, reachable: false, status: null, redirected: false, finalUrl: null, error: 'disallowed-host', manualVerified, needsManualReview: !manualVerified };
    }
    try {
      const response = await fetchImpl(source.url, {
        method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(timeoutMs),
        headers: { 'user-agent': 'AIModelSourceAudit/1.0 (+offline editorial verification)' }
      });
      return {
        id: source.id, url: source.url, reachable: response.ok || [401, 403, 405, 429].includes(response.status),
        status: response.status, redirected: Boolean(response.redirected), finalUrl: response.url || source.url, error: null,
        manualVerified, needsManualReview: false
      };
    } catch (error) {
      return { id: source.id, url: source.url, reachable: false, status: null, redirected: false, finalUrl: null, error: error.message, manualVerified, needsManualReview: !manualVerified };
    }
  }));
}

async function main() {
  const results = await auditSources();
  const reachable = results.filter((item) => item.reachable).length;
  const redirected = results.filter((item) => item.redirected).length;
  const manuallyVerified = results.filter((item) => item.manualVerified).length;
  const pending = results.filter((item) => item.needsManualReview);
  console.log(`官方来源审计：${reachable}/${results.length} 自动可访问，${redirected} 个发生重定向，${manuallyVerified} 个已有人工复核记录，${pending.length} 个仍需人工复核。`);
  for (const item of pending) console.log(`- ${item.id}: ${item.error || `HTTP ${item.status}`}`);
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) await main();
