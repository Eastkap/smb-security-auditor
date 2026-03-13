"use client";

import type { AuditResult } from "@/lib/audit";
import { getStatusColor } from "@/lib/audit";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
} from "lucide-react";
import { useState } from "react";

interface ResultsProps {
  result: AuditResult;
}

function GradeRing({
  grade,
  score,
  color,
}: {
  grade: string;
  score: number;
  color: string;
}) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-32 h-32 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted/30"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-4xl font-bold font-mono"
          style={{ color }}
        >
          {grade}
        </span>
        <span className="text-sm text-muted-foreground font-mono">
          {score}/100
        </span>
      </div>
    </div>
  );
}

function CategoryBar({
  label,
  score,
  maxScore = 10,
}: {
  label: string;
  score: number;
  maxScore?: number;
}) {
  const pct = (score / maxScore) * 100;
  const color =
    pct >= 80 ? "#10B981" : pct >= 60 ? "#F59E0B" : "#EF4444";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground">
          {score.toFixed(1)}/{maxScore}
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted/50 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function CheckItem({
  name,
  status,
  detail,
  fix,
}: {
  name: string;
  status: "pass" | "warn" | "fail";
  detail: string;
  fix?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const color = getStatusColor(status);

  const StatusIcon =
    status === "pass"
      ? ShieldCheck
      : status === "warn"
        ? ShieldAlert
        : ShieldX;

  const handleCopy = () => {
    if (fix) {
      navigator.clipboard.writeText(fix);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left"
      >
        <StatusIcon className="w-5 h-5 shrink-0" style={{ color }} />
        <span className="flex-1 text-sm font-medium">{name}</span>
        <Badge
          variant="outline"
          className="text-xs capitalize"
          style={{
            borderColor: color + "40",
            color: color,
            backgroundColor: color + "10",
          }}
        >
          {status}
        </Badge>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>
      {expanded && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border">
          <p className="text-sm text-muted-foreground">{detail}</p>
          {fix && (
            <div className="relative bg-muted/50 rounded-lg p-3">
              <p className="text-sm font-mono text-foreground pr-8">{fix}</p>
              <button
                onClick={handleCopy}
                className="absolute top-3 right-3 p-1 rounded hover:bg-muted transition-colors"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-muted-foreground" />
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function Results({ result }: ResultsProps) {
  const failCount = result.checks.filter((c) => c.status === "fail").length;
  const warnCount = result.checks.filter((c) => c.status === "warn").length;
  const passCount = result.checks.filter((c) => c.status === "pass").length;

  return (
    <section className="px-4 pb-16">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Score header */}
        <Card className="p-8 bg-card border-border">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <GradeRing
              grade={result.grade}
              score={result.overallScore}
              color={result.gradeColor}
            />
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold mb-2">
                Security Report for{" "}
                <span className="font-mono text-indigo-400">
                  {new URL(result.url).hostname}
                </span>
              </h2>
              <p className="text-muted-foreground mb-4">
                Scanned on{" "}
                {result.timestamp.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <Badge
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                >
                  {passCount} Passed
                </Badge>
                <Badge
                  variant="outline"
                  className="border-amber-500/30 text-amber-400 bg-amber-500/10"
                >
                  {warnCount} Warnings
                </Badge>
                <Badge
                  variant="outline"
                  className="border-red-500/30 text-red-400 bg-red-500/10"
                >
                  {failCount} Failed
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* Category scores */}
        <Card className="p-6 bg-card border-border">
          <h3 className="text-lg font-semibold mb-4">Category Scores</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(result.categories).map(([key, cat]) => (
              <CategoryBar
                key={key}
                label={cat.label}
                score={cat.score}
              />
            ))}
          </div>
        </Card>

        {/* Detailed checks */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Detailed Findings</h3>
          <div className="space-y-2">
            {result.checks.map((check, i) => (
              <CheckItem key={i} {...check} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
