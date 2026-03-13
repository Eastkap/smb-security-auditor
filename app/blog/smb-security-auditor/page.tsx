import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { Footer } from "@/components/footer";

export const metadata = {
  title: "How I Built a Security Auditor for Small Businesses in One Night",
  description:
    "Most small business owners have no idea if their website is secure. I built a tool that tells them in 30 seconds — with a clear score and fix-it checklist.",
};

export default function BlogPost() {
  return (
    <main className="min-h-screen bg-background">
      <article className="max-w-3xl mx-auto px-4 py-16">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>

        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
            <Calendar className="w-3.5 h-3.5" />
            <span>March 13, 2026</span>
            <span>·</span>
            {["webdev", "javascript", "typescript", "productivity"].map(
              (tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                >
                  {tag}
                </span>
              )
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            How I Built a Security Auditor for Small Businesses in One Night
          </h1>
          <p className="text-lg text-muted-foreground">
            Most small business owners have no idea if their website is secure.
            I built a tool that tells them in 30 seconds — with a clear score
            and fix-it checklist.
          </p>
        </header>

        {/* Content */}
        <div className="prose prose-invert prose-lg max-w-none [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-12 [&_h2]:mb-4 [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_p]:mb-4 [&_strong]:text-foreground [&_code]:text-indigo-400 [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_pre]:bg-card [&_pre]:border [&_pre]:border-border [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:overflow-x-auto [&_a]:text-indigo-400 [&_a]:underline [&_a]:underline-offset-4">
          <p>
            Last Tuesday my friend asked me a simple question: &quot;Is my
            bakery&apos;s website secure?&quot; He&apos;s got a WordPress site,
            takes online orders, and stores customer emails. He had absolutely no
            idea if any of it was safe.
          </p>

          <p>
            I did a quick manual check. Expired SSL certificate. No security
            headers. Email addresses exposed in the source code. No DMARC on his
            domain. His site was essentially a &quot;hack me&quot; sign.
          </p>

          <p>
            The thing is, he&apos;s not stupid — he&apos;s a baker. He
            shouldn&apos;t need to understand certificate chains or
            Content-Security-Policy headers. But the existing tools? Either too
            technical (SSL Labs dumps a wall of cipher suite data) or too shallow
            (most &quot;security scanners&quot; just check if SSL exists, not if
            it&apos;s configured correctly).
          </p>

          <p>
            So I built <strong>SMB Security Auditor</strong> — paste a URL, get
            an A-F grade, see exactly what&apos;s wrong and how to fix it.
          </p>

          <h2>The Core Insight</h2>

          <p>
            Small business owners don&apos;t need penetration testing. They need
            a <strong>health checkup</strong>. The kind that says &quot;you&apos;re
            at a B, here are the 3 things that would get you to an A&quot; — not
            &quot;your server is vulnerable to CVE-2024-XXXX.&quot;
          </p>

          <p>
            That framing changed everything. Instead of building a security
            scanner, I built a <strong>grading system</strong>. Each check gets
            scored 0-10, the scores roll up into categories (SSL, Headers, DNS,
            Exposure), and categories roll into an overall grade.
          </p>

          <pre>
            <code>{`function calculateGrade(score: number) {
  if (score >= 90) return { grade: 'A', color: 'emerald' };
  if (score >= 80) return { grade: 'B', color: 'blue' };
  if (score >= 70) return { grade: 'C', color: 'amber' };
  if (score >= 50) return { grade: 'D', color: 'orange' };
  return { grade: 'F', color: 'red' };
}`}</code>
          </pre>

          <p>Simple. Visual. Immediately understandable.</p>

          <h2>What I Built</h2>

          <p>
            The stack is Next.js 16, Tailwind v4, shadcn/ui, TypeScript — my
            standard nightly-build stack at this point. But the interesting part
            is the audit engine.
          </p>

          <p>I&apos;m running five independent checks:</p>

          <p>
            <strong>SSL/TLS</strong> — Certificate validity, expiration, protocol
            version, chain trust
            <br />
            <strong>Security Headers</strong> — CSP, X-Frame-Options, HSTS,
            X-Content-Type-Options, Referrer-Policy
            <br />
            <strong>DNS Configuration</strong> — SPF, DKIM, DMARC records (email
            authentication)
            <br />
            <strong>Email Exposure</strong> — Scanning page source for exposed
            mailto links and plaintext emails
            <br />
            <strong>Common Vulnerabilities</strong> — Directory listing, exposed
            admin panels, server version disclosure
          </p>

          <p>
            Each check returns a structured result with a score, status
            (pass/warn/fail), and a human-readable explanation with a concrete
            fix.
          </p>

          <p>
            The scoring weights matter. SSL and headers are weighted higher than
            email exposure because a missing CSP is a bigger deal than a published
            support email. Getting this balance right took some iteration — I
            started with equal weights and the grades didn&apos;t feel right.
          </p>

          <h2>What Surprised Me</h2>

          <p>
            <strong>Most sites are worse than you&apos;d think.</strong> I tested
            20 random small business websites from Google Maps. Only 2 scored
            above a B. The average was a D+. Missing DMARC records were nearly
            universal. Several had expired certificates.
          </p>

          <p>
            <strong>The fix-it checklist was the most important feature.</strong>{" "}
            People don&apos;t just want to know they&apos;re failing — they want to
            know <em>exactly</em> what to do. &quot;Add this line to your
            DNS&quot; is infinitely more useful than &quot;configure DMARC.&quot;
          </p>

          <p>
            <strong>Client-side scanning is limited but good enough.</strong> I
            can&apos;t do deep port scans or server-side checks from the browser.
            But for the use case — small business health checks — client-side
            headers analysis and DNS lookups cover 80% of common issues.
          </p>

          <h2>What I&apos;d Do Next</h2>

          <p>
            The obvious next step is a server-side scanning API. A proper backend
            could do port scanning, deeper SSL analysis, subdomain enumeration,
            and check for known vulnerabilities in detected CMS versions.
          </p>

          <p>
            I&apos;d also love to add <strong>scheduled monitoring</strong> —
            &quot;email me if my grade drops&quot; — because security isn&apos;t a
            one-time thing. Certificates expire. Headers get lost in redesigns.
            SPF records break when you switch email providers.
          </p>

          <h2>Try It</h2>

          <p>
            I built this in one evening. It&apos;s free, no signup required. Paste
            your URL and see your score:
          </p>

          <p>
            <Link href="/">SMB Security Auditor →</Link>
          </p>

          <p>
            And if you run a small business — seriously, check your site. You
            might be surprised.
          </p>
        </div>
      </article>
      <Footer />
    </main>
  );
}
