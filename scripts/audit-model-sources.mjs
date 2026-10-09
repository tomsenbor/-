import { fileURLToPath } from 'node:url';
import { basename } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { isAllowedOfficialSource, modelSources } from '../src/lib/model-sources.mjs';

export async function auditSources(sources = modelSources, { fetchImpl = globalThis.fetch, timeoutMs = 12000 } = {}) {
  return Promise.all(sources.map(async (source) => {
    const manualVerified = source.verificationStatus === 'verified'
      && ['manual', 'cross-checked'].includes(source.verificationMethod)
      && Boolean(source.verifiedAt);
    if (!isAllowedOfficialSource(source.url)) {
      return { id: source.id, url: source.url, reachable: false, bodyReadable: false, restricted: false,
        status: null, redirected: false, finalUrl: null, finalUrlAllowed: false,
        error: 'disallowed-host', manualVerified, needsManualReview: true, verificationInvalidated: false };
    }
    try {
      let requestUrl = source.url;
      let redirected = false;
      let response;
      for (let redirects = 0; redirects <= 5; redirects += 1) {
        response = await fetchImpl(requestUrl, {
          method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(timeoutMs),
          headers: { 'user-agent': 'AIModelSourceAudit/1.0 (+offline editorial verification)' }
        });
        const location = response.headers?.get('location');
        if (![301, 302, 303, 307, 308].includes(response.status) || !location) break;
        const next = new URL(location, requestUrl).href;
        redirected = true;
        if (!isAllowedOfficialSource(next)) {
          return { id: source.id, url: source.url, reachable: false, bodyReadable: false, restricted: false,
            status: response.status, redirected, finalUrl: next, finalUrlAllowed: false,
            error: 'disallowed-final-host', manualVerified, needsManualReview: true, verificationInvalidated: false };
        }
        requestUrl = next;
      }
      const finalUrl = response.url || requestUrl;
      const finalUrlAllowed = isAllowedOfficialSource(finalUrl);
      const body = response.ok && finalUrlAllowed && typeof response.text === 'function' ? await response.text() : '';
      const restricted = [401, 403, 405, 429].includes(response.status)
        || /<title[^>]*>\s*(Just a moment|Access Denied|Sign in)/i.test(body);
      const bodyReadable = Boolean(response.ok && finalUrlAllowed && !restricted
        && body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]*>/g, '').trim().length > 30);
      return {
        id: source.id, url: source.url, reachable: Boolean(response.ok && finalUrlAllowed), bodyReadable, restricted,
        status: response.status, redirected: redirected || Boolean(response.redirected), finalUrl, finalUrlAllowed,
        error: finalUrlAllowed ? null : 'disallowed-final-host',
        manualVerified, needsManualReview: !bodyReadable, verificationInvalidated: false
      };
    } catch (error) {
      return { id: source.id, url: source.url, reachable: false, bodyReadable: false, restricted: false,
        status: null, redirected: false, finalUrl: null, finalUrlAllowed: null, error: error.message,
        manualVerified, needsManualReview: true, verificationInvalidated: false };
    }
  }));
}

async function main() {
  const results = await auditSources();
  const reachable = results.filter((item) => item.reachable).length;
  const redirected = results.filter((item) => item.redirected).length;
  const manuallyVerified = results.filter((item) => item.manualVerified).length;
  const pending = results.filter((item) => item.needsManualReview);
  const readable = results.filter(item => item.bodyReadable).length;
  const asOf = new Date().toISOString().slice(0, 10);
  console.log(`官方来源审计：${reachable}/${results.length} HTTP成功，${readable} 个收到可读正文，${redirected} 个发生重定向，${manuallyVerified} 个有历史人工复核记录，${pending.length} 个本次访问待复核。正文可读不代表已自动验证参数。`);
  for (const item of pending) console.log(`- ${item.id}: ${item.error || `HTTP ${item.status}`}`);
  const outputPath = process.argv[2];
  if (outputPath) await writeFile(outputPath, JSON.stringify({ asOf, results }, null, 2), 'utf8');
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) await main();
