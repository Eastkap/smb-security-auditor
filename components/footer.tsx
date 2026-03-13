"use client";

import Link from "next/link";
import { Shield, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border py-12 px-4">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Shield className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <span className="font-semibold text-sm">SMB Security Auditor</span>
            <p className="text-xs text-muted-foreground">
              Know your security. Fix what matters.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <Link
            href="/blog"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Blog
          </Link>
          <span className="text-muted-foreground flex items-center gap-1">
            Made by Jacobo with <Heart className="w-3 h-3 text-red-400 fill-red-400" />
          </span>
        </div>
      </div>
    </footer>
  );
}
