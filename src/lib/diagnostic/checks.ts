// "Diagnostic flash": a short, passive check of a domain, explained in plain French.
// Only public information: DNS records and one visit of the homepage, like any visitor.
// Deeper checks (DKIM, plugins, exposed folders) stay in the paid diagnostic on purpose.
import { Resolver } from 'node:dns/promises';
import { fetchPage, httpRedirectsToHttps, type PageResponse } from './net.ts';

export type Status = 'ok' | 'warn' | 'bad' | 'info';

export interface Check {
  label: string;
  /** What was found, short */
  value: string;
  status: Status;
  /** What it means, one sentence */
  meaning?: string;
  /** What to do, one sentence */
  action?: string;
}

export interface Report {
  domain: string;
  notFound: boolean;
  email: Check[];
  web: Check[];
}

export const statusLabel: Record<Status, string> = { ok: 'OK', warn: 'À améliorer', bad: 'À corriger', info: 'Info' };

const UNKNOWN = Symbol('unknown');

function resolver() {
  const r = new Resolver({ timeout: 2500, tries: 2 });
  r.setServers(['1.1.1.1', '9.9.9.9', '8.8.8.8']);
  return r;
}

/** Empty list when the record does not exist, UNKNOWN when DNS did not answer. */
async function dnsQuery<T>(query: () => Promise<T[]>): Promise<T[] | typeof UNKNOWN | 'NXDOMAIN'> {
  try {
    return await query();
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === 'ENOTFOUND') return 'NXDOMAIN';
    if (code === 'ENODATA') return [];
    return UNKNOWN;
  }
}

const unknownCheck = (label: string): Check => ({ label, value: 'Vérification impossible pour le moment, réessayez dans quelques minutes', status: 'info' });

// ---------- E-mail ----------

const providers: [RegExp, string][] = [
  [/(^|\.)(google|googlemail)\.com$/, 'Google Workspace'],
  [/\.(outlook|office365)\.com$|\.protection\.outlook\.com$/, 'Microsoft 365'],
  [/\.ovh\.net$|\.ovh\.com$/, 'OVHcloud'],
  [/\.gandi\.net$/, 'Gandi'],
  [/\.(ionos|1and1|kundenserver)\.[a-z.]+$/, 'IONOS'],
  [/\.infomaniak\.ch$/, 'Infomaniak'],
  [/\.o2switch\.net$/, 'o2switch'],
  [/\.zoho\.(com|eu)$/, 'Zoho Mail'],
  [/\.protonmail\.ch$/, 'Proton Mail'],
  [/\.improvmx\.com$/, 'ImprovMX'],
  [/\.mailo\.com$/, 'Mailo'],
  [/\.(orange|wanadoo)\.fr$/, 'Orange'],
  [/\.hostinger\.com$/, 'Hostinger'],
];

function mailProvider(mx: { exchange: string; priority: number }[] | typeof UNKNOWN | 'NXDOMAIN'): Check {
  const label = 'Messagerie';
  if (mx === UNKNOWN) return unknownCheck(label);
  if (mx === 'NXDOMAIN' || mx.length === 0) {
    return { label, value: 'Aucun serveur de messagerie déclaré', status: 'info', meaning: 'Ce domaine ne reçoit pas d\'e-mails, ou ils passent par une autre adresse.' };
  }
  const host = [...mx].sort((a, b) => a.priority - b.priority)[0].exchange.toLowerCase().replace(/\.$/, '');
  const name = providers.find(([re]) => re.test(host))?.[1];
  return { label, value: name ? `${name} (${host})` : host, status: 'info', meaning: 'Le service qui reçoit vos e-mails. C\'est là que se règlent SPF, DKIM et DMARC.' };
}

function spfCheck(txt: string[] | typeof UNKNOWN | 'NXDOMAIN'): Check {
  const label = 'SPF';
  if (txt === UNKNOWN) return unknownCheck(label);
  const spf = txt === 'NXDOMAIN' ? [] : txt.filter((t) => /^v=spf1(\s|$)/i.test(t));
  const meaning = 'SPF liste les serveurs autorisés à envoyer des e-mails avec votre adresse.';
  if (spf.length === 0) {
    return { label, value: 'Aucun enregistrement SPF', status: 'bad', meaning, action: 'Ajoutez un enregistrement SPF fourni par votre messagerie. Votre prestataire peut le faire en quelques minutes.' };
  }
  if (spf.length > 1) {
    return { label, value: `${spf.length} enregistrements SPF au lieu d'un seul`, status: 'bad', meaning: 'Avec plusieurs SPF, aucun n\'est pris en compte par les serveurs qui reçoivent vos e-mails.', action: 'Fusionnez-les en un seul enregistrement.' };
  }
  const all = spf[0].toLowerCase().match(/\s([+?~-]?)all\b/);
  if (all && (all[1] === '' || all[1] === '+')) {
    return { label, value: 'SPF présent, mais il autorise tout le monde (« +all »)', status: 'bad', meaning: 'N\'importe quel serveur peut envoyer des e-mails en votre nom.', action: 'Remplacez « +all » par « ~all » ou « -all ».' };
  }
  if (!all || all[1] === '?') {
    return { label, value: 'SPF présent, mais sans consigne claire pour les autres serveurs', status: 'warn', meaning, action: 'Terminez l\'enregistrement par « ~all » ou « -all ».' };
  }
  return { label, value: 'Expéditeurs autorisés déclarés', status: 'ok', meaning };
}

function dmarcCheck(txt: string[] | typeof UNKNOWN | 'NXDOMAIN'): Check {
  const label = 'DMARC';
  if (txt === UNKNOWN) return unknownCheck(label);
  const dmarc = txt === 'NXDOMAIN' ? [] : txt.filter((t) => /^v=DMARC1\s*;/i.test(t));
  const action = 'Passez progressivement à « quarantine » puis « reject », après avoir vérifié que vos propres envois sont bien reconnus.';
  if (dmarc.length !== 1) {
    return {
      label, value: dmarc.length ? 'Plusieurs enregistrements DMARC : aucun n\'est valide' : 'Aucun enregistrement DMARC', status: 'bad',
      meaning: 'Rien n\'empêche quelqu\'un d\'envoyer un faux e-mail avec votre adresse, par exemple un faux appel aux dons.',
      action: 'Ajoutez un enregistrement DMARC, d\'abord en observation, puis en mode protection.',
    };
  }
  const policy = dmarc[0].match(/(?:^|;)\s*p\s*=\s*([a-z]+)/i)?.[1]?.toLowerCase();
  const pct = Number(dmarc[0].match(/(?:^|;)\s*pct\s*=\s*(\d+)/i)?.[1] ?? 100);
  if (policy === 'reject' || policy === 'quarantine') {
    if (pct < 100) return { label, value: `Politique « ${policy} » sur ${pct} % des e-mails seulement`, status: 'warn', meaning: 'Une partie des faux e-mails à votre nom peut encore passer.', action: 'Montez progressivement à 100 %.' };
    return { label, value: `Politique « ${policy} » : les faux e-mails sont ${policy === 'reject' ? 'refusés' : 'mis en indésirables'}`, status: 'ok', meaning: 'Votre adresse est protégée contre l\'usurpation.' };
  }
  return {
    label, value: 'Politique « none » : usurpation possible', status: 'bad',
    meaning: 'DMARC est en simple observation : un faux e-mail avec votre adresse arrive quand même dans la boîte de réception.',
    action,
  };
}

// ---------- Web ----------

const certErrors = new Set([
  'CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN',
  'UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'CERT_NOT_YET_VALID', 'CERT_REVOKED', 'CERT_UNTRUSTED',
]);

const dateFr = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });

type PageResult = { page: PageResponse; host: string } | { error: string; host: string };

async function loadHomepage(domain: string, signal: AbortSignal): Promise<PageResult> {
  let last: PageResult = { error: 'ENOTFOUND', host: domain };
  for (const host of [domain, `www.${domain}`]) {
    try {
      return { page: await fetchPage(`https://${host}/`, signal), host };
    } catch (err) {
      const code = (err as { code?: string }).code ?? (signal.aborted ? 'ETIMEDOUT' : 'ERROR');
      last = { error: code, host };
      // Only try www. when the bare domain has no website at all
      if (!['ENOTFOUND', 'ENODATA', 'ECONNREFUSED'].includes(code)) return last;
    }
  }
  return last;
}

function httpsCheck(result: PageResult, redirect: boolean | null): Check {
  const label = 'Connexion sécurisée';
  if ('error' in result) {
    if (result.error === 'ENOTFOUND' || result.error === 'ENODATA') return { label, value: 'Aucun site web trouvé sur ce domaine', status: 'info' };
    if (result.error === 'EBLOCKED') return { label, value: 'Adresse non publique : site non analysé', status: 'info' };
    if (certErrors.has(result.error)) {
      return {
        label, value: result.error === 'CERT_HAS_EXPIRED' ? 'Certificat expiré' : 'Certificat non valide', status: 'bad',
        meaning: 'Les navigateurs affichent un avertissement à vos visiteurs, et beaucoup quittent le site.',
        action: 'Demandez à votre hébergeur de renouveler le certificat. Il est souvent gratuit et automatique.',
      };
    }
    return {
      label, value: `Le site ne répond pas en HTTPS (${result.host})`, status: 'warn',
      meaning: 'Sans HTTPS, ce que vos visiteurs saisissent (formulaire, adhésion, don) peut être lu en chemin.',
      action: 'Vérifiez avec votre hébergeur que le site est bien servi en HTTPS.',
    };
  }
  const until = result.page.certValidTo;
  const soon = until && until.getTime() - Date.now() < 14 * 86400e3;
  const value = until ? `Certificat valide jusqu'au ${dateFr(until)}` : 'Certificat valide';
  if (soon) return { label, value, status: 'warn', meaning: 'Le certificat expire bientôt.', action: 'Vérifiez qu\'il se renouvelle automatiquement.' };
  if (redirect === false) {
    return {
      label, value: `${value}, mais l'adresse en http:// reste ouverte`, status: 'warn',
      meaning: 'Un visiteur qui tape l\'adresse sans « https » reste sur une connexion non protégée.',
      action: 'Demandez une redirection automatique de http:// vers https://.',
    };
  }
  return { label, value: redirect ? `${value}, redirection depuis http:// active` : value, status: 'ok', meaning: 'Les échanges entre vos visiteurs et le site sont chiffrés.' };
}

const header = (page: PageResponse, name: string) => {
  const v = page.headers[name];
  return (Array.isArray(v) ? v.join(', ') : v ?? '').trim();
};

function hstsCheck(page: PageResponse): Check {
  const label = 'HSTS';
  const meaning = 'Demande au navigateur de toujours utiliser HTTPS pour votre site, même si on tape l\'adresse sans.';
  const hsts = header(page, 'strict-transport-security');
  const maxAge = Number(hsts.match(/max-age\s*=\s*"?(\d+)/i)?.[1] ?? NaN);
  if (!hsts || Number.isNaN(maxAge) || maxAge === 0) return { label, value: 'Absent', status: 'warn', meaning, action: 'Votre hébergeur peut l\'activer en une ligne de configuration.' };
  if (maxAge < 15552000) return { label, value: maxAge < 86400 ? 'Actif, mais pour moins d\'un jour' : `Actif, mais pour ${Math.round(maxAge / 86400)} jours seulement`, status: 'warn', meaning, action: 'Une durée de six mois ou plus est recommandée.' };
  return { label, value: 'Actif', status: 'ok', meaning };
}

function headersCheck(page: PageResponse): Check {
  const label = 'Protections du navigateur';
  const csp = header(page, 'content-security-policy');
  const checks: [string, boolean][] = [
    ['Content-Security-Policy', !!csp],
    ['X-Content-Type-Options', /nosniff/i.test(header(page, 'x-content-type-options'))],
    ['protection contre l\'affichage dans une autre page', !!header(page, 'x-frame-options') || /frame-ancestors/i.test(csp)],
    ['Referrer-Policy', !!header(page, 'referrer-policy')],
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([n]) => n);
  const meaning = 'Ces réglages demandent au navigateur de bloquer certaines attaques : contenu injecté, site piégé dans une autre page.';
  if (!missing.length) return { label, value: '4 sur 4 en place', status: 'ok', meaning };
  return { label, value: `${4 - missing.length} sur 4 en place. Manque : ${missing.join(', ')}`, status: 'warn', meaning, action: 'Votre hébergeur ou prestataire peut les ajouter dans la configuration du site.' };
}

// PHP branches still receiving security fixes, with their end date (php.net/supported-versions)
const phpSecurityEnd: Record<string, string> = { '8.2': '2026-12-31', '8.3': '2027-12-31', '8.4': '2028-12-31', '8.5': '2029-12-31' };

function softwareCheck(page: PageResponse): Check {
  const label = 'Logiciels visibles';
  const found: string[] = [];
  const generator = page.body.match(/<meta[^>]+name=["']generator["'][^>]*>/i)?.[0].match(/content=["']([^"']{1,80})["']/i)?.[1]?.trim();
  if (generator) found.push(generator);
  else if (/\/wp-content\/|\/wp-includes\//i.test(page.body)) found.push('WordPress');
  const powered = header(page, 'x-powered-by');
  if (powered) found.push(powered);
  const server = header(page, 'server');
  if (/\d/.test(server)) found.push(server);

  const php = powered.match(/PHP\/(\d+)\.(\d+)/i);
  if (php) {
    const branch = `${php[1]}.${php[2]}`;
    const end = phpSecurityEnd[branch];
    const supported = end ? new Date(`${end}T23:59:59Z`) > new Date() : Number(php[1]) > 8;
    if (!supported) {
      return {
        label, value: `PHP ${branch} : plus de mises à jour de sécurité`, status: 'bad',
        meaning: 'Les failles découvertes dans cette version ne seront plus corrigées.',
        action: 'Demandez à votre hébergeur ou prestataire de passer à une version de PHP maintenue.',
      };
    }
  }
  const versioned = found.filter((s) => /\d+\.\d+/.test(s));
  if (versioned.length) {
    return {
      label, value: `Version affichée : ${versioned.join(', ')}`, status: 'warn',
      meaning: 'Afficher la version exacte aide un attaquant à chercher une faille connue.',
      action: 'Vérifiez que tout est à jour, puis masquez les numéros de version.',
    };
  }
  return { label, value: found.length ? `${found.join(', ')}, version masquée` : 'Aucune version affichée', status: 'ok', meaning: 'Les versions de vos logiciels ne sont pas affichées publiquement.' };
}

// ---------- Report ----------

export async function runDiagnostic(domain: string): Promise<Report> {
  const dns = resolver();
  const signal = AbortSignal.timeout(7000);
  const [txt, dmarcTxt, mx, home, redirect] = await Promise.all([
    dnsQuery(() => dns.resolveTxt(domain).then((r) => r.map((c) => c.join('')))),
    dnsQuery(() => dns.resolveTxt(`_dmarc.${domain}`).then((r) => r.map((c) => c.join('')))),
    dnsQuery(() => dns.resolveMx(domain)),
    loadHomepage(domain, signal),
    httpRedirectsToHttps(domain, signal),
  ]);

  const notFound = txt === 'NXDOMAIN' && mx === 'NXDOMAIN' && 'error' in home;
  const web: Check[] = [httpsCheck(home, redirect)];
  if ('page' in home) web.push(hstsCheck(home.page), headersCheck(home.page), softwareCheck(home.page));

  return {
    domain,
    notFound,
    email: [mailProvider(mx), spfCheck(txt), dmarcCheck(dmarcTxt)],
    web,
  };
}
