"use client";

import { Shield } from "lucide-react";

export function Hero() {
  return (
    <section className="relative py-24 px-4 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-4xl mx-auto text-center">
        {/* Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 mb-8">
          <Shield className="w-8 h-8 text-indigo-400" />
        </div>

        {/* Headline */}
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
          Is Your Website Leaving
          <br />
          the Door{" "}
          <span className="text-indigo-400">Unlocked</span>?
        </h1>

        {/* Subheadline */}
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
          Paste your URL and get an instant, plain-English security score — no IT degree required.
        </p>

        {/* Trust signals */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {["No signup required", "Results in 30 seconds", "Free forever"].map(
            (signal) => (
              <span
                key={signal}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              >
                {signal}
              </span>
            )
          )}
        </div>
      </div>
    </section>
  );
}
