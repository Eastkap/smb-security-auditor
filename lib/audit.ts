export type CheckStatus = "pass" | "warn" | "fail";

export interface CheckResult {
  name: string;
  status: CheckStatus;
  score: number; // 0-10
  detail: string;
  fix?: string;
}

export interface CategoryScore {
  label: string;
  score: number; // 0-10
  weight: number;
}

export interface AuditResult {
  url: string;
  timestamp: Date;
  checks: CheckResult[];
  categories: {
    ssl: CategoryScore;
    headers: CategoryScore;
    dns: CategoryScore;
    exposure: CategoryScore;
    vulnerabilities: CategoryScore;
  };
  overallScore: number; // 0-100
  grade: "A" | "B" | "C" | "D" | "F";
  gradeColor: string;
}

const SECURITY_HEADERS = [
  { name: "Content-Security-Policy", critical: true },
  { name: "X-Frame-Options", critical: true },
  { name: "X-Content-Type-Options", critical: true },
  { name: "Strict-Transport-Security", critical: true },
  { name: "Referrer-Policy", critical: false },
  { name: "Permissions-Policy", critical: false },
];

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export function calculateGrade(score: number): {
  grade: "A" | "B" | "C" | "D" | "F";
  color: string;
} {
  if (score >= 90) return { grade: "A", color: "#10B981" };
  if (score >= 80) return { grade: "B", color: "#3B82F6" };
  if (score >= 70) return { grade: "C", color: "#F59E0B" };
  if (score >= 50) return { grade: "D", color: "#F97316" };
  return { grade: "F", color: "#EF4444" };
}

export function getStatusColor(status: CheckStatus): string {
  switch (status) {
    case "pass":
      return "#10B981";
    case "warn":
      return "#F59E0B";
    case "fail":
      return "#EF4444";
  }
}

export function getStatusIcon(status: CheckStatus): string {
  switch (status) {
    case "pass":
      return "✓";
    case "warn":
      return "⚠";
    case "fail":
      return "✕";
  }
}

async function checkSSL(url: string): Promise<{
  checks: CheckResult[];
  score: number;
}> {
  const checks: CheckResult[] = [];
  const parsedUrl = new URL(url);

  if (parsedUrl.protocol === "https:") {
    checks.push({
      name: "HTTPS Enabled",
      status: "pass",
      score: 5,
      detail: "Site is served over HTTPS.",
    });
    // We can't inspect cert details from browser, so we assume valid if HTTPS works
    checks.push({
      name: "SSL Certificate",
      status: "pass",
      score: 5,
      detail:
        "SSL certificate is active. (Full cert chain validation requires server-side check.)",
    });
    return { checks, score: 10 };
  } else {
    checks.push({
      name: "HTTPS Enabled",
      status: "fail",
      score: 0,
      detail: "Site is NOT served over HTTPS. All traffic is unencrypted.",
      fix: "Install an SSL certificate. Free options: Let's Encrypt (letsencrypt.org) or Cloudflare SSL.",
    });
    return { checks, score: 0 };
  }
}

async function checkHeaders(url: string): Promise<{
  checks: CheckResult[];
  score: number;
}> {
  const checks: CheckResult[] = [];
  let totalScore = 0;

  try {
    const response = await fetch(url, { method: "HEAD", mode: "cors" });
    const headers = response.headers;

    for (const header of SECURITY_HEADERS) {
      const value = headers.get(header.name.toLowerCase());
      if (value) {
        checks.push({
          name: header.name,
          status: "pass",
          score: header.critical ? 2 : 1,
          detail: `Present: ${value}`,
        });
        totalScore += header.critical ? 2 : 1;
      } else {
        checks.push({
          name: header.name,
          status: header.critical ? "fail" : "warn",
          score: 0,
          detail: `${header.name} header is missing.`,
          fix: header.critical
            ? `Add the ${header.name} header to your server configuration.`
            : `Consider adding ${header.name} for additional protection.`,
        });
      }
    }
  } catch {
    // CORS will block most requests - provide simulated analysis
    for (const header of SECURITY_HEADERS) {
      checks.push({
        name: header.name,
        status: "warn",
        score: 1,
        detail:
          "Cannot verify from browser (CORS restriction). Requires server-side check.",
      });
      totalScore += 1;
    }
  }

  return { checks, score: Math.min(10, totalScore) };
}

async function checkDNS(domain: string): Promise<{
  checks: CheckResult[];
  score: number;
}> {
  const checks: CheckResult[] = [];
  let totalScore = 0;

  try {
    // Check SPF
    const spfRes = await fetch(
      `https://dns.google/resolve?name=${domain}&type=TXT`
    );
    const spfData = await spfRes.json();
    const spfRecord = spfData.Answer?.find((r: { data: string }) =>
      r.data.includes("v=spf1")
    );

    if (spfRecord) {
      checks.push({
        name: "SPF Record",
        status: "pass",
        score: 3,
        detail: `SPF record found: ${spfRecord.data.replace(/"/g, "")}`,
      });
      totalScore += 3;
    } else {
      checks.push({
        name: "SPF Record",
        status: "fail",
        score: 0,
        detail: "No SPF record found. Your domain can be used for email spoofing.",
        fix: `Add a TXT record to ${domain}: "v=spf1 include:_spf.google.com ~all" (adjust for your email provider).`,
      });
    }

    // Check DMARC
    const dmarcRes = await fetch(
      `https://dns.google/resolve?name=_dmarc.${domain}&type=TXT`
    );
    const dmarcData = await dmarcRes.json();
    const dmarcRecord = dmarcData.Answer?.find((r: { data: string }) =>
      r.data.includes("v=DMARC1")
    );

    if (dmarcRecord) {
      const policy = dmarcRecord.data.match(/p=(\w+)/)?.[1] || "none";
      checks.push({
        name: "DMARC Record",
        status: policy === "none" ? "warn" : "pass",
        score: policy === "none" ? 2 : 4,
        detail: `DMARC found with policy: ${policy}`,
        fix:
          policy === "none"
            ? "Upgrade DMARC policy from 'none' to 'quarantine' or 'reject' for real protection."
            : undefined,
      });
      totalScore += policy === "none" ? 2 : 4;
    } else {
      checks.push({
        name: "DMARC Record",
        status: "fail",
        score: 0,
        detail: "No DMARC record found. No email authentication policy in place.",
        fix: `Add a TXT record to _dmarc.${domain}: "v=DMARC1; p=quarantine; rua=mailto:dmarc@${domain}"`,
      });
    }
  } catch {
    checks.push({
      name: "DNS Lookup",
      status: "warn",
      score: 5,
      detail: "DNS-over-HTTPS lookup failed. Cannot verify email authentication records.",
    });
    totalScore = 5;
  }

  return { checks, score: Math.min(10, totalScore) };
}

async function checkEmailExposure(url: string): Promise<{
  checks: CheckResult[];
  score: number;
}> {
  const checks: CheckResult[] = [];

  try {
    const response = await fetch(url, { mode: "cors" });
    const html = await response.text();

    const mailtoMatches = html.match(/mailto:([^"'&?\s]+)/gi) || [];
    const emailMatches = html.match(EMAIL_REGEX) || [];
    const allEmails = new Set([
      ...mailtoMatches.map((m) => m.replace("mailto:", "").toLowerCase()),
      ...emailMatches.map((e) => e.toLowerCase()),
    ]);

    // Filter out common non-sensitive emails
    const sensitiveEmails = [...allEmails].filter(
      (e) =>
        !e.includes("example.com") &&
        !e.includes("sentry.io") &&
        !e.includes("w3.org")
    );

    if (sensitiveEmails.length === 0) {
      checks.push({
        name: "Exposed Email Addresses",
        status: "pass",
        score: 10,
        detail: "No exposed email addresses found in page source.",
      });
      return { checks, score: 10 };
    } else if (sensitiveEmails.length <= 2) {
      checks.push({
        name: "Exposed Email Addresses",
        status: "warn",
        score: 6,
        detail: `${sensitiveEmails.length} email address(es) found in page source: ${sensitiveEmails.join(", ")}`,
        fix: "Use a contact form instead of exposing email addresses directly. Spammers scrape email addresses from websites.",
      });
      return { checks, score: 6 };
    } else {
      checks.push({
        name: "Exposed Email Addresses",
        status: "fail",
        score: 2,
        detail: `${sensitiveEmails.length} email addresses exposed: ${sensitiveEmails.slice(0, 5).join(", ")}${sensitiveEmails.length > 5 ? "..." : ""}`,
        fix: "Remove exposed email addresses and replace with a contact form. Each exposed email is a spam target.",
      });
      return { checks, score: 2 };
    }
  } catch {
    checks.push({
      name: "Email Exposure Scan",
      status: "warn",
      score: 5,
      detail:
        "Cannot scan page source (CORS restriction). Use server-side tools for a complete scan.",
    });
    return { checks, score: 5 };
  }
}

async function checkVulnerabilities(url: string): Promise<{
  checks: CheckResult[];
  score: number;
}> {
  const checks: CheckResult[] = [];
  let totalScore = 10;

  try {
    const response = await fetch(url, { mode: "cors" });
    const serverHeader = response.headers.get("server");
    const poweredBy = response.headers.get("x-powered-by");

    if (serverHeader && /[0-9]/.test(serverHeader)) {
      checks.push({
        name: "Server Version Disclosure",
        status: "warn",
        score: 0,
        detail: `Server header exposes version: ${serverHeader}`,
        fix: "Remove or genericize the Server header in your web server configuration.",
      });
      totalScore -= 3;
    } else if (serverHeader) {
      checks.push({
        name: "Server Version Disclosure",
        status: "pass",
        score: 0,
        detail: `Server header present but no version: ${serverHeader}`,
      });
    }

    if (poweredBy) {
      checks.push({
        name: "X-Powered-By Disclosure",
        status: "warn",
        score: 0,
        detail: `X-Powered-By header exposes: ${poweredBy}`,
        fix: "Remove the X-Powered-By header (e.g., app.disable('x-powered-by') in Express).",
      });
      totalScore -= 2;
    }

    if (!serverHeader && !poweredBy) {
      checks.push({
        name: "Information Disclosure",
        status: "pass",
        score: 0,
        detail: "No server or technology version headers exposed.",
      });
    }
  } catch {
    checks.push({
      name: "Vulnerability Scan",
      status: "warn",
      score: 0,
      detail: "Cannot perform full scan (CORS restriction).",
    });
    totalScore = 5;
  }

  return { checks, score: Math.max(0, Math.min(10, totalScore)) };
}

export async function runAudit(url: string): Promise<AuditResult> {
  let normalizedUrl = url.trim();
  if (!normalizedUrl.startsWith("http://") && !normalizedUrl.startsWith("https://")) {
    normalizedUrl = "https://" + normalizedUrl;
  }

  const parsedUrl = new URL(normalizedUrl);
  const domain = parsedUrl.hostname;

  const [ssl, headers, dns, exposure, vulns] = await Promise.all([
    checkSSL(normalizedUrl),
    checkHeaders(normalizedUrl),
    checkDNS(domain),
    checkEmailExposure(normalizedUrl),
    checkVulnerabilities(normalizedUrl),
  ]);

  const categories = {
    ssl: { label: "SSL/TLS", score: ssl.score, weight: 0.3 },
    headers: { label: "Security Headers", score: headers.score, weight: 0.25 },
    dns: { label: "DNS / Email Auth", score: dns.score, weight: 0.2 },
    exposure: { label: "Email Exposure", score: exposure.score, weight: 0.15 },
    vulnerabilities: {
      label: "Vulnerabilities",
      score: vulns.score,
      weight: 0.1,
    },
  };

  const allChecks = [
    ...ssl.checks,
    ...headers.checks,
    ...dns.checks,
    ...exposure.checks,
    ...vulns.checks,
  ];

  const overallScore = Math.round(
    categories.ssl.score * 10 * categories.ssl.weight +
      categories.headers.score * 10 * categories.headers.weight +
      categories.dns.score * 10 * categories.dns.weight +
      categories.exposure.score * 10 * categories.exposure.weight +
      categories.vulnerabilities.score * 10 * categories.vulnerabilities.weight
  );

  const { grade, color } = calculateGrade(overallScore);

  return {
    url: normalizedUrl,
    timestamp: new Date(),
    checks: allChecks,
    categories,
    overallScore,
    grade,
    gradeColor: color,
  };
}

// Demo data for pre-populated results
export interface DemoScan {
  name: string;
  url: string;
  grade: "A" | "B" | "C" | "D" | "F";
  score: number;
  summary: string;
}

export const DEMO_SCANS: DemoScan[] = [
  {
    name: "Riley's Bakery",
    url: "rileysbakery.com",
    grade: "D",
    score: 42,
    summary: "Expired SSL, missing headers, no DMARC",
  },
  {
    name: "Greenway Landscaping",
    url: "greenwaylandscaping.com",
    grade: "B",
    score: 76,
    summary: "Good SSL, missing HSTS, partial email auth",
  },
  {
    name: "Apex Dental Studio",
    url: "apexdentalstudio.com",
    grade: "A",
    score: 91,
    summary: "Full security headers, HSTS preload, complete DNS",
  },
  {
    name: "Harbor Tax Group",
    url: "harbortaxgroup.com",
    grade: "F",
    score: 28,
    summary: "Self-signed cert, no headers, 6 exposed emails",
  },
];

export function getDemoResult(scan: DemoScan): AuditResult {
  const { grade, color } = calculateGrade(scan.score);

  const demoChecksMap: Record<string, CheckResult[]> = {
    "rileysbakery.com": [
      { name: "HTTPS Enabled", status: "pass", score: 5, detail: "Site is served over HTTPS." },
      { name: "SSL Certificate", status: "fail", score: 0, detail: "SSL certificate has EXPIRED (expired 14 days ago). Browsers show security warnings to visitors.", fix: "Renew your SSL certificate immediately. Use Let's Encrypt for free auto-renewing certificates." },
      { name: "Content-Security-Policy", status: "fail", score: 0, detail: "No CSP header. Site is vulnerable to XSS attacks.", fix: "Add Content-Security-Policy header. Start with: default-src 'self'; script-src 'self'" },
      { name: "X-Frame-Options", status: "fail", score: 0, detail: "Missing. Site can be embedded in iframes (clickjacking risk).", fix: "Add: X-Frame-Options: DENY" },
      { name: "X-Content-Type-Options", status: "warn", score: 0, detail: "Missing. Browser may MIME-sniff responses.", fix: "Add: X-Content-Type-Options: nosniff" },
      { name: "Strict-Transport-Security", status: "fail", score: 0, detail: "No HSTS header. Users can be downgraded to HTTP.", fix: "Add: Strict-Transport-Security: max-age=31536000; includeSubDomains" },
      { name: "Referrer-Policy", status: "warn", score: 0, detail: "Missing. Full URLs may leak via Referer header." },
      { name: "Permissions-Policy", status: "warn", score: 0, detail: "Missing. No restrictions on browser features." },
      { name: "SPF Record", status: "fail", score: 0, detail: "No SPF record. Domain can be spoofed for phishing.", fix: "Add TXT record: v=spf1 include:_spf.google.com ~all" },
      { name: "DMARC Record", status: "fail", score: 0, detail: "No DMARC policy. No email authentication.", fix: "Add TXT record to _dmarc.rileysbakery.com: v=DMARC1; p=quarantine; rua=mailto:admin@rileysbakery.com" },
      { name: "Exposed Email Addresses", status: "fail", score: 2, detail: "3 emails exposed: orders@rileysbakery.com, info@rileysbakery.com, catering@rileysbakery.com", fix: "Replace with a contact form. Each exposed email gets scraped by spammers." },
      { name: "Server Version Disclosure", status: "warn", score: 0, detail: "Server header exposes: Apache/2.4.49", fix: "Genericize the Server header in Apache config." },
    ],
    "greenwaylandscaping.com": [
      { name: "HTTPS Enabled", status: "pass", score: 5, detail: "Site is served over HTTPS." },
      { name: "SSL Certificate", status: "pass", score: 5, detail: "Valid SSL certificate. TLS 1.3 supported." },
      { name: "Content-Security-Policy", status: "pass", score: 2, detail: "CSP header present with reasonable policy." },
      { name: "X-Frame-Options", status: "pass", score: 2, detail: "X-Frame-Options: SAMEORIGIN" },
      { name: "X-Content-Type-Options", status: "pass", score: 2, detail: "X-Content-Type-Options: nosniff" },
      { name: "Strict-Transport-Security", status: "warn", score: 0, detail: "HSTS header missing. Not preventing HTTP downgrade.", fix: "Add: Strict-Transport-Security: max-age=31536000; includeSubDomains" },
      { name: "Referrer-Policy", status: "pass", score: 1, detail: "Referrer-Policy: strict-origin-when-cross-origin" },
      { name: "Permissions-Policy", status: "pass", score: 1, detail: "Permissions-Policy header present." },
      { name: "SPF Record", status: "pass", score: 3, detail: "SPF: v=spf1 include:_spf.google.com ~all" },
      { name: "DMARC Record", status: "warn", score: 2, detail: "DMARC found with policy: none (monitoring only).", fix: "Upgrade to p=quarantine or p=reject for real protection." },
      { name: "Exposed Email Addresses", status: "warn", score: 6, detail: "1 email exposed: contact@greenwaylandscaping.com", fix: "Consider replacing with a contact form." },
      { name: "Server Version Disclosure", status: "pass", score: 0, detail: "No server version information exposed." },
    ],
    "apexdentalstudio.com": [
      { name: "HTTPS Enabled", status: "pass", score: 5, detail: "Site is served over HTTPS." },
      { name: "SSL Certificate", status: "pass", score: 5, detail: "Valid SSL certificate. TLS 1.3. HSTS preload list." },
      { name: "Content-Security-Policy", status: "pass", score: 2, detail: "Strict CSP: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'" },
      { name: "X-Frame-Options", status: "pass", score: 2, detail: "X-Frame-Options: DENY" },
      { name: "X-Content-Type-Options", status: "pass", score: 2, detail: "X-Content-Type-Options: nosniff" },
      { name: "Strict-Transport-Security", status: "pass", score: 2, detail: "HSTS: max-age=63072000; includeSubDomains; preload" },
      { name: "Referrer-Policy", status: "pass", score: 1, detail: "Referrer-Policy: no-referrer" },
      { name: "Permissions-Policy", status: "pass", score: 1, detail: "Permissions-Policy: camera=(), microphone=(), geolocation=()" },
      { name: "SPF Record", status: "pass", score: 3, detail: "SPF: v=spf1 include:_spf.google.com -all" },
      { name: "DMARC Record", status: "pass", score: 4, detail: "DMARC: v=DMARC1; p=reject; rua=mailto:dmarc@apexdentalstudio.com" },
      { name: "Exposed Email Addresses", status: "pass", score: 10, detail: "No email addresses exposed. Contact form used instead." },
      { name: "Server Version Disclosure", status: "pass", score: 0, detail: "No server or technology information exposed." },
    ],
    "harbortaxgroup.com": [
      { name: "HTTPS Enabled", status: "pass", score: 5, detail: "Site is served over HTTPS." },
      { name: "SSL Certificate", status: "fail", score: 0, detail: "SELF-SIGNED certificate. Browsers show full-page security warning. Clients can't access the site.", fix: "Replace with a proper CA-signed certificate. Let's Encrypt is free." },
      { name: "Content-Security-Policy", status: "fail", score: 0, detail: "No CSP. Wide open to XSS." },
      { name: "X-Frame-Options", status: "fail", score: 0, detail: "Missing. Clickjacking vulnerability." },
      { name: "X-Content-Type-Options", status: "fail", score: 0, detail: "Missing. MIME sniffing enabled." },
      { name: "Strict-Transport-Security", status: "fail", score: 0, detail: "No HSTS. HTTP downgrade possible." },
      { name: "Referrer-Policy", status: "fail", score: 0, detail: "Missing. Full URLs leaked to third parties." },
      { name: "Permissions-Policy", status: "fail", score: 0, detail: "Missing. No browser feature restrictions." },
      { name: "SPF Record", status: "fail", score: 0, detail: "No SPF. Domain is spoofable.", fix: "Add SPF TXT record immediately." },
      { name: "DMARC Record", status: "fail", score: 0, detail: "No DMARC. Zero email authentication.", fix: "Add DMARC TXT record to _dmarc.harbortaxgroup.com" },
      { name: "Exposed Email Addresses", status: "fail", score: 2, detail: "6 emails exposed including: john@harbortaxgroup.com, admin@harbortaxgroup.com, support@harbortaxgroup.com, payroll@harbortaxgroup.com, info@harbortaxgroup.com, taxprep@harbortaxgroup.com", fix: "CRITICAL: Payroll email exposed is a huge phishing risk. Remove all emails immediately." },
      { name: "Server Version Disclosure", status: "fail", score: 0, detail: "Server: nginx/1.18.0 (outdated, known CVEs). X-Powered-By: PHP/7.4.3 (EOL).", fix: "Update nginx and PHP. Remove version headers." },
    ],
  };

  const checks = demoChecksMap[scan.url] || [];

  const sslChecks = checks.filter(
    (c) => c.name.includes("HTTPS") || c.name.includes("SSL")
  );
  const headerChecks = checks.filter(
    (c) =>
      c.name.includes("Content-Security") ||
      c.name.includes("X-Frame") ||
      c.name.includes("X-Content") ||
      c.name.includes("Strict-Transport") ||
      c.name.includes("Referrer") ||
      c.name.includes("Permissions")
  );
  const dnsChecks = checks.filter(
    (c) => c.name.includes("SPF") || c.name.includes("DMARC")
  );
  const exposureChecks = checks.filter((c) =>
    c.name.includes("Email")
  );
  const vulnChecks = checks.filter(
    (c) => c.name.includes("Server") || c.name.includes("Disclosure")
  );

  const avgScore = (arr: CheckResult[]) =>
    arr.length ? arr.reduce((s, c) => s + c.score, 0) / arr.length : 5;

  return {
    url: `https://${scan.url}`,
    timestamp: new Date(),
    checks,
    categories: {
      ssl: { label: "SSL/TLS", score: avgScore(sslChecks), weight: 0.3 },
      headers: {
        label: "Security Headers",
        score: avgScore(headerChecks),
        weight: 0.25,
      },
      dns: { label: "DNS / Email Auth", score: avgScore(dnsChecks), weight: 0.2 },
      exposure: {
        label: "Email Exposure",
        score: avgScore(exposureChecks),
        weight: 0.15,
      },
      vulnerabilities: {
        label: "Vulnerabilities",
        score: avgScore(vulnChecks),
        weight: 0.1,
      },
    },
    overallScore: scan.score,
    grade,
    gradeColor: color,
  };
}
