"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface ScannerProps {
  onScan: (url: string) => void;
  isScanning: boolean;
}

const SCAN_STEPS = [
  "Checking SSL/TLS...",
  "Analyzing security headers...",
  "Looking up DNS records...",
  "Scanning for exposed emails...",
  "Running vulnerability checks...",
];

export function Scanner({ onScan, isScanning }: ScannerProps) {
  const [url, setUrl] = useState("");
  const [currentStep, setCurrentStep] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || isScanning) return;

    // Simulate progress steps
    setCurrentStep(0);
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= SCAN_STEPS.length - 1) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 800);

    onScan(url.trim());
  };

  return (
    <section className="px-4 pb-16">
      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="relative">
          {/* Glowing ring effect */}
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 via-indigo-400/30 to-indigo-500/20 rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition-opacity" />

          <div className="relative flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Enter your website URL (e.g., example.com)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isScanning}
                className="pl-12 h-14 text-base bg-card border-border rounded-xl focus-visible:ring-indigo-500/50"
              />
            </div>
            <Button
              type="submit"
              disabled={!url.trim() || isScanning}
              className="h-14 px-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-base transition-colors"
            >
              {isScanning ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Scanning...
                </>
              ) : (
                "Check My Site"
              )}
            </Button>
          </div>
        </form>

        {/* Scan progress */}
        {isScanning && (
          <div className="mt-6 space-y-3">
            <Progress
              value={((currentStep + 1) / SCAN_STEPS.length) * 100}
              className="h-2 bg-muted"
            />
            <p className="text-sm text-muted-foreground text-center animate-pulse">
              {SCAN_STEPS[currentStep]}
            </p>
          </div>
        )}

        {/* Scan type pills */}
        {!isScanning && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {["SSL/TLS", "Headers", "DNS", "Emails", "Vulnerabilities"].map(
              (label) => (
                <span
                  key={label}
                  className="px-3 py-1 rounded-md text-xs font-mono text-muted-foreground bg-muted/50 border border-border"
                >
                  {label}
                </span>
              )
            )}
          </div>
        )}
      </div>
    </section>
  );
}
