# PLAN.md — SMB Security Auditor

## Stack
Next.js 16 + Tailwind v4 + shadcn/ui + TypeScript + lucide-react

## Architecture

### Pages
- `/` — Main app (hero + scanner + results + features + footer)
- `/blog` — Blog listing
- `/blog/smb-security-auditor` — Blog article (renders BLOG.md)

### Color Palette
- Background: `#0F1117` (near-black)
- Primary: `#4F46E5` (indigo)
- Accent: `#10B981` (emerald — pass/secure)
- Danger: `#EF4444` (red — critical failures)
- Warning: `#F59E0B` (amber — warnings)
- Text: `#F9FAFB` (near-white), `#9CA3AF` (muted)

### Audit Engine (`lib/audit.ts`)
Client-side security checks. No backend needed for demo.

**5 Check Categories:**

1. **SSL/TLS Score** (weight: 30%)
   - Fetch the URL and check response protocol
   - Note: actual SSL cert checks require server-side. For client-side demo, we simulate based on HTTPS availability and response headers.

2. **Security Headers** (weight: 25%)
   - Fetch the URL, inspect response headers
   - Check: Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Strict-Transport-Security, Referrer-Policy, Permissions-Policy
   - Each header present = points

3. **DNS / Email Auth** (weight: 20%)
   - Note: browser can't do DNS lookups directly. Use a public DNS-over-HTTPS API (e.g., Google DNS JSON API: `https://dns.google/resolve`)
   - Check: SPF (TXT `_domainkey`), DMARC (TXT `_dmarc`)

4. **Email Exposure** (weight: 15%)
   - Parse page HTML for `mailto:` links and regex for email patterns
   - Count exposed emails

5. **Common Vulnerabilities** (weight: 10%)
   - Check for: server version header exposure, directory listing indicators, common admin paths (robots.txt analysis)

### Score Calculation
```typescript
interface CheckResult {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  score: number; // 0-10
  detail: string;
  fix?: string; // actionable fix
}

interface AuditResult {
  url: string;
  timestamp: Date;
  checks: CheckResult[];
  categoryScores: {
    ssl: number;
    headers: number;
    dns: number;
    exposure: number;
    vulnerabilities: number;
  };
  overallScore: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
}
```

### UI Components

**Hero Section:**
- Full-width, py-24
- Headline: "Is Your Website Leaving the Door Unlocked?"
- Subheadline
- URL input with glowing ring (shadcn Input + Button)
- 3 trust pills below: "No signup", "Results in 30 seconds", "Free forever"

**Scan Progress:**
- Animated progress bar with 5 steps (one per check category)
- Each step lights up as it completes

**Results Dashboard:**
- Large grade badge (A-F) with color-coded ring
- Category score bars (SSL, Headers, DNS, Exposure, Vulnerabilities)
- Detailed check list with pass/warn/fail icons + fix suggestions
- "Share Report" button

**Features Grid:**
- 3-col on desktop, 1-col mobile
- shadcn Cards with lucide icons: ShieldCheck, ListChecks, ScanSearch, Share2

**Demo Data:**
- Pre-loaded results for 4 SMBs (see DESIGN.md)
- Shown as "Recent Scans" in sidebar or below hero

**Blog Route:**
- `/blog` — simple listing
- `/blog/smb-security-auditor` — renders BLOG.md as styled article

**Footer:**
- Product name, tagline, "Made by Jacobo with love", link to /blog

### File Structure
```
app/
  layout.tsx          # dark mode class='dark' on html
  page.tsx            # main page: hero + scanner + results + features + footer
  globals.css         # tailwind + shadcn theme
  blog/
    page.tsx          # blog listing
    smb-security-auditor/
      page.tsx        # blog article
lib/
  audit.ts            # audit engine (all check logic)
  utils.ts            # cn() helper
components/
  ui/                 # shadcn components
  hero.tsx            # hero section
  scanner.tsx         # URL input + scan trigger
  results.tsx         # grade badge + category scores + check details
  features.tsx        # feature cards grid
  recent-scans.tsx    # demo data sidebar
  footer.tsx          # footer
```
