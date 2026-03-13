# DESIGN.md — SMB Security Auditor

## 1. HERO

- **Headline:** Is Your Website Leaving the Door Unlocked?
- **Subheadline:** Paste your URL and get an instant, plain-English security score — no IT degree required.
- **CTA:** Check My Site Now

## 2. FEATURES

| Icon | Name | Description |
|------|------|-------------|
| `ShieldCheck` | Instant Security Score | Get an A-F grade on your site's security posture in under 30 seconds |
| `ListChecks` | Prioritized Fix-It Checklist | Every issue comes with a plain-English explanation and copy-paste solution |
| `ScanSearch` | Full-Spectrum Scan | SSL, headers, DNS, exposed emails, common vulnerabilities — all in one pass |
| `Share2` | Shareable Report | Download or share a clean report card to send to your developer |

## 3. VISUAL

- **Dark-first** design
- **Primary:** `#4F46E5` (indigo)
- **Accent:** `#10B981` (emerald green — for passing scores)
- **Background:** `#0F1117` (near-black)
- **Danger:** `#EF4444` (red — for critical failures)
- **Warning:** `#F59E0B` (amber — for warnings)
- **Success:** `#10B981` (emerald)
- **Fonts:** Inter (UI) + JetBrains Mono (scores, technical values)

## 4. EMPTY STATE

The landing page IS the empty state. Centered URL input with a glowing ring, three trust signals beneath ("No signup required", "Results in 30 seconds", "Free forever"), and five scan-type pill labels (SSL, Headers, DNS, Emails, Vulnerabilities). No dashboard chrome until a scan completes. Feels like a security command center waiting to activate.

## 5. DEMO DATA (pre-loaded)

4 fictional SMB audit results, pre-populated so the app looks alive:

1. **Riley's Bakery** (rileysbakery.com) — **D** (42/100)
   - SSL: Expired certificate (critical)
   - Headers: Missing CSP, X-Frame-Options (warning)
   - DNS: No DMARC record (critical)
   - Emails: 3 exposed email addresses
   - Score breakdown: SSL 2/10, Headers 4/10, DNS 3/10, Exposure 5/10

2. **Greenway Landscaping** (greenwaylandscaping.com) — **B** (76/100)
   - SSL: Valid, TLS 1.3 (pass)
   - Headers: CSP present, missing HSTS (warning)
   - DNS: SPF + DKIM configured, no DMARC (warning)
   - Emails: 1 exposed email
   - Score breakdown: SSL 9/10, Headers 7/10, DNS 8/10, Exposure 7/10

3. **Apex Dental Studio** (apexdentalstudio.com) — **A** (91/100)
   - SSL: Valid, TLS 1.3, HSTS preload (pass)
   - Headers: All critical headers present (pass)
   - DNS: Full SPF + DKIM + DMARC (pass)
   - Emails: 0 exposed
   - Score breakdown: SSL 10/10, Headers 9/10, DNS 10/10, Exposure 8/10

4. **Harbor Tax Group** (harbortaxgroup.com) — **F** (28/100)
   - SSL: Self-signed certificate (critical)
   - Headers: No security headers at all (critical)
   - DNS: No SPF, no DKIM, no DMARC (critical)
   - Emails: 6 exposed email addresses
   - Score breakdown: SSL 1/10, Headers 2/10, DNS 1/10, Exposure 3/10

## 6. TONE

**Serious. Approachable. Clinical. Trustworthy. Urgent-but-calm.**

Not a toy — feels like a real security tool. Not scary — feels like a helpful doctor's checkup. Clean typography, generous whitespace, score cards that demand attention. Minimal animation — only on the score reveal and scan progress.
