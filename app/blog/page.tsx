import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { Footer } from "@/components/footer";

const posts = [
  {
    slug: "smb-security-auditor",
    title: "How I Built a Security Auditor for Small Businesses in One Night",
    description:
      "Most small business owners have no idea if their website is secure. I built a tool that tells them in 30 seconds — with a clear score and fix-it checklist.",
    date: "March 13, 2026",
    tags: ["webdev", "typescript", "productivity"],
  },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to SMB Security Auditor
        </Link>

        <h1 className="text-4xl font-bold mb-4">Blog</h1>
        <p className="text-muted-foreground mb-12">
          Building in public. One product per night.
        </p>

        <div className="space-y-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block group"
            >
              <article className="p-6 rounded-xl border border-border bg-card hover:border-indigo-500/30 transition-colors">
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{post.date}</span>
                  <span>·</span>
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className="text-xl font-semibold mb-2 group-hover:text-indigo-400 transition-colors">
                  {post.title}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {post.description}
                </p>
              </article>
            </Link>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
