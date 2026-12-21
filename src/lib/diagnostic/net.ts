// Network helpers for the "Diagnostic flash".
// The server fetches a homepage the visitor names, so every request must be
// unable to reach private or local addresses (server-side request forgery).
import { lookup } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP } from 'node:net';
import type { TLSSocket } from 'node:tls';
import { domainToASCII } from 'node:url';

/** Turns what the visitor typed (domain, URL or e-mail) into a plain domain name, or null. */
export function normalizeDomain(input: string): string | null {
  let s = input.trim().toLowerCase();
  if (!s || s.length > 300) return null;
  if (s.includes('@')) s = s.slice(s.lastIndexOf('@') + 1);
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  s = s.split(/[/?#]/)[0];
  s = s.replace(/:\d+$/, '').replace(/\.$/, '');
  if (s.startsWith('www.')) s = s.slice(4);
  const ascii = domainToASCII(s);
  if (!ascii || ascii.length > 253) return null;
  const labels = ascii.split('.');
  if (labels.length < 2) return null;
  const label = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;
  if (!labels.every((l) => label.test(l))) return null;
  // The last label must look like a real TLD: rejects IP literals and names like "localhost"
  if (!/^([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(labels[labels.length - 1])) return null;
  if (['local', 'localhost', 'internal', 'lan', 'home', 'corp', 'test', 'invalid', 'example', 'onion', 'arpa'].includes(labels[labels.length - 1])) return null;
  return ascii;
}

const blocked = new BlockList();
for (const [net, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) blocked.addSubnet(net, prefix, 'ipv4');
for (const [net, prefix] of [
  ['::', 128], ['::1', 128], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['100::', 64], ['2001::', 23],
  ['2001:db8::', 32], ['2002::', 16], ['fc00::', 7], ['fe80::', 10], ['fec0::', 10], ['ff00::', 8],
] as const) blocked.addSubnet(net, prefix, 'ipv6');

/** True when the address is public, routable internet. */
export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked.check(address, 'ipv4');
  if (family !== 6) return false;
  const mapped = address.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return !blocked.check(mapped[1], 'ipv4');
  if (/^::ffff:/i.test(address)) return false;
  return !blocked.check(address, 'ipv6');
}

/**
 * DNS lookup used for every outgoing connection: it refuses the whole host if any
 * address is not public. The socket then connects to the address checked here,
 * so a second, different DNS answer cannot slip in.
 */
function safeLookup(hostname: string, options: object, callback: (...args: any[]) => void) {
  lookup(hostname, { all: true, verbatim: true }, (err, addresses) => {
    if (err) return callback(err);
    if (!addresses.length || !addresses.every((a) => isPublicAddress(a.address))) {
      const e = Object.assign(new Error('Blocked address'), { code: 'EBLOCKED' });
      return callback(e);
    }
    if ((options as { all?: boolean }).all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
}

export interface PageResponse {
  url: string;
  status: number;
  headers: http.IncomingHttpHeaders;
  body: string;
  /** End of validity of the HTTPS certificate */
  certValidTo?: Date;
}

const MAX_BODY = 512 * 1024;
const USER_AGENT = 'Mozilla/5.0 (compatible; DiagnosticFlash/1.0; +https://xavrsl.com/diagnostic-flash/)';

/** One GET request, no redirects followed, body capped. Only ports 80 and 443. */
function getOnce(url: URL, signal: AbortSignal): Promise<PageResponse> {
  return new Promise((resolve, reject) => {
    const mod = url.protocol === 'https:' ? https : http;
    const req = mod.request(url, {
      method: 'GET',
      lookup: safeLookup as any,
      signal,
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,*/*;q=0.5', 'accept-language': 'fr' },
    }, (res) => {
      const chunks: Buffer[] = [];
      let size = 0;
      const cert = (res.socket as TLSSocket).getPeerCertificate?.();
      const certValidTo = cert?.valid_to ? new Date(cert.valid_to) : undefined;
      const done = () => resolve({ url: url.href, status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString('utf8'), certValidTo });
      res.on('data', (c: Buffer) => {
        if (size >= MAX_BODY) return;
        chunks.push(c);
        size += c.length;
        if (size >= MAX_BODY) { res.destroy(); done(); }
      });
      res.on('end', done);
      res.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

function allowedUrl(url: URL): boolean {
  if (url.username || url.password) return false;
  // IP literals skip the DNS lookup, so they are checked here
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) && !isPublicAddress(host)) return false;
  if (url.protocol === 'https:') return url.port === '' || url.port === '443';
  if (url.protocol === 'http:') return url.port === '' || url.port === '80';
  return false;
}

/** GET with up to 3 redirects. Every hop goes through the same address checks. */
export async function fetchPage(start: string, signal: AbortSignal, maxRedirects = 3): Promise<PageResponse & { hops: string[] }> {
  let url = new URL(start);
  const hops: string[] = [];
  for (let i = 0; ; i++) {
    if (!allowedUrl(url)) throw Object.assign(new Error('Blocked URL'), { code: 'EBLOCKED' });
    const res = await getOnce(url, signal).catch((err) => { throw Object.assign(err, { hopUrl: url.href }); });
    const location = res.headers.location;
    if (res.status >= 300 && res.status < 400 && location && i < maxRedirects) {
      hops.push(url.href);
      url = new URL(location, url);
      continue;
    }
    return { ...res, hops };
  }
}

/** Does the plain-HTTP address end up on HTTPS? null when it does not answer at all. */
export async function httpRedirectsToHttps(domain: string, signal: AbortSignal): Promise<boolean | null> {
  try {
    const res = await fetchPage(`http://${domain}/`, signal);
    return res.url.startsWith('https:');
  } catch (err) {
    // The redirect reached HTTPS, but that request failed: still a redirect
    const url = (err as { hopUrl?: string }).hopUrl;
    if (!url || url === `http://${domain}/`) return null;
    return url.startsWith('https:');
  }
}
