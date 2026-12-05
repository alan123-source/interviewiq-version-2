"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  helpArticles,
  searchablePages,
} from "@/features/help/services/help-mock-data";

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPages = useMemo(() => {
    if (!normalizedQuery) {
      return [];
    }

    return searchablePages.filter((page) => {
      const searchableText = [
        page.title,
        page.description,
        ...page.keywords,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const filteredArticles = useMemo(() => {
    if (!normalizedQuery) {
      return helpArticles;
    }

    return helpArticles.filter((article) => {
      const searchableText = [
        article.title,
        article.category,
        article.description,
        article.content,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border bg-card px-6 py-10 text-center sm:px-10">
        <p className="text-sm font-medium text-primary">
          Help Center
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          How can we help?
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Search for pages, features, and answers about using InterviewIQ.
        </p>

        <div className="mx-auto mt-6 max-w-xl">
          <label
            htmlFor="help-search"
            className="sr-only"
          >
            Search InterviewIQ
          </label>

          <input
            id="help-search"
            type="search"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
            placeholder="Search resumes, interviews, analytics..."
            className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </section>

      {normalizedQuery && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">
            Search results
          </h2>

          {filteredPages.length === 0 &&
          filteredArticles.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <p className="font-medium">
                No results found
              </p>

              <p className="mt-2 text-sm text-muted-foreground">
                Try a different search term.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredPages.map((page) => (
                <Link
                  key={page.href}
                  href={page.href}
                  className="rounded-xl border bg-card p-5 transition hover:border-primary/40 hover:shadow-sm"
                >
                  <h3 className="font-semibold">
                    {page.title}
                  </h3>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {page.description}
                  </p>

                  <p className="mt-4 text-sm font-medium text-primary">
                    Open page →
                  </p>
                </Link>
              ))}

              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="rounded-xl border bg-card p-5"
                >
                  <p className="text-xs font-medium text-primary">
                    {article.category}
                  </p>

                  <h3 className="mt-2 font-semibold">
                    {article.title}
                  </h3>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {article.content}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {!normalizedQuery && (
        <>
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">
                Quick links
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Jump directly to a frequently used feature.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {searchablePages.slice(0, 6).map((page) => (
                <Link
                  key={page.href}
                  href={page.href}
                  className="rounded-xl border bg-card p-5 transition hover:border-primary/40 hover:shadow-sm"
                >
                  <h3 className="font-semibold">
                    {page.title}
                  </h3>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {page.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">
                Frequently asked questions
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Common questions about the platform.
              </p>
            </div>

            <div className="space-y-3">
              {helpArticles.map((article) => (
                <details
                  key={article.id}
                  className="group rounded-xl border bg-card p-5"
                >
                  <summary className="cursor-pointer list-none font-medium">
                    <span className="flex items-center justify-between gap-4">
                      {article.title}

                      <span className="text-muted-foreground transition group-open:rotate-180">
                        ↓
                      </span>
                    </span>
                  </summary>

                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    {article.content}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="rounded-xl border border-dashed p-5">
        <h2 className="font-semibold">
          Still need help?
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Support contact and ticket submission will be added when
          the backend support workflow is implemented.
        </p>
      </section>
    </div>
  );
}