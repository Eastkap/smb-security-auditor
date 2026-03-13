"use client";

import type { DemoScan } from "@/lib/audit";
import { DEMO_SCANS } from "@/lib/audit";
import { calculateGrade } from "@/lib/audit";
import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";

interface RecentScansProps {
  onSelectScan: (scan: DemoScan) => void;
}

export function RecentScans({ onSelectScan }: RecentScansProps) {
  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold">Recent Scans</h3>
          <span className="text-xs text-muted-foreground ml-2">
            Click to view report
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEMO_SCANS.map((scan) => {
            const { color } = calculateGrade(scan.score);
            return (
              <button
                key={scan.url}
                onClick={() => onSelectScan(scan)}
                className="text-left"
              >
                <Card className="p-4 bg-card border-border hover:border-indigo-500/30 transition-all hover:shadow-lg hover:shadow-indigo-500/5 cursor-pointer">
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center font-bold font-mono text-lg"
                      style={{
                        backgroundColor: color + "15",
                        color: color,
                        border: `1px solid ${color}30`,
                      }}
                    >
                      {scan.grade}
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">
                      {scan.score}/100
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm mb-1">{scan.name}</h4>
                  <p className="text-xs font-mono text-muted-foreground mb-2">
                    {scan.url}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {scan.summary}
                  </p>
                </Card>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
