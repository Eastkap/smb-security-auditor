"use client";

import { Card } from "@/components/ui/card";
import { ShieldCheck, ListChecks, ScanSearch, Share2 } from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Instant Security Score",
    description:
      "Get an A-F grade on your site's security posture in under 30 seconds — clear, simple, actionable.",
  },
  {
    icon: ListChecks,
    title: "Prioritized Fix-It Checklist",
    description:
      "Every issue comes with a plain-English explanation and copy-paste solution your developer can act on today.",
  },
  {
    icon: ScanSearch,
    title: "Full-Spectrum Scan",
    description:
      "SSL certificates, HTTP security headers, DNS configuration, exposed emails, and common vulnerabilities — all in one pass.",
  },
  {
    icon: Share2,
    title: "Shareable Report",
    description:
      "Download or share a clean report card to send to your developer, IT team, or insurance provider.",
  },
];

export function Features() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">
            Everything You Need to Know
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            No technical expertise required. We check the same things a security
            consultant would — and explain them in plain English.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="p-6 bg-card border-border hover:border-indigo-500/30 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4 group-hover:bg-indigo-500/15 transition-colors">
                <feature.icon className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
