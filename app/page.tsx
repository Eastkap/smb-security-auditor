"use client";

import { useState } from "react";
import { Hero } from "@/components/hero";
import { Scanner } from "@/components/scanner";
import { Results } from "@/components/results";
import { Features } from "@/components/features";
import { RecentScans } from "@/components/recent-scans";
import { Footer } from "@/components/footer";
import {
  runAudit,
  getDemoResult,
  type AuditResult,
  type DemoScan,
} from "@/lib/audit";

export default function Home() {
  const [result, setResult] = useState<AuditResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async (url: string) => {
    setIsScanning(true);
    setResult(null);
    try {
      const auditResult = await runAudit(url);
      setResult(auditResult);
    } catch {
      // If real scan fails (CORS, etc.), show a helpful message
      // and offer demo data
      setResult(null);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectDemo = (scan: DemoScan) => {
    setIsScanning(true);
    setResult(null);
    // Simulate a brief scan
    setTimeout(() => {
      const demoResult = getDemoResult(scan);
      setResult(demoResult);
      setIsScanning(false);
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-background">
      <Hero />
      <Scanner onScan={handleScan} isScanning={isScanning} />

      {result && <Results result={result} />}

      {!result && !isScanning && (
        <>
          <RecentScans onSelectScan={handleSelectDemo} />
          <Features />
        </>
      )}

      {result && <Features />}
      <Footer />
    </main>
  );
}
