"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Heart, RefreshCw, SearchX } from "lucide-react";
import type { DiscoverProfile } from "../components/ProfileCard";

type MatchesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; matches: DiscoverProfile[] };

type MatchesResponse = {
  matches?: unknown;
  error?: string;
};

function isDiscoverProfile(value: unknown): value is DiscoverProfile {
  if (!value || typeof value !== "object") return false;

  const profile = value as Record<string, unknown>;

  return (
    typeof profile.id === "string" &&
    typeof profile.name === "string" &&
    typeof profile.age === "number" &&
    typeof profile.photo === "string" &&
    typeof profile.bio === "string" &&
    typeof profile.city === "string" &&
    Array.isArray(profile.interests) &&
    profile.interests.every((interest) => typeof interest === "string")
  );
}

export default function MatchesPage() {
  const [state, setState] = useState<MatchesState>({ status: "loading" });

  const loadMatches = useCallback(async (): Promise<MatchesState> => {
    try {
      const response = await fetch("/api/matches", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      const body = (await response.json()) as MatchesResponse;

      if (!response.ok) {
        throw new Error(body.error ?? "Unable to load your matches.");
      }

      if (
        !Array.isArray(body.matches) ||
        !body.matches.every(isDiscoverProfile)
      ) {
        throw new Error("The matches response was unexpected.");
      }

      return { status: "ready", matches: body.matches };
    } catch (error) {
      return {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to load your matches.",
      };
    }
  }, []);

  useEffect(() => {
    let active = true;

    void loadMatches().then((result) => {
      if (active) setState(result);
    });

    return () => {
      active = false;
    };
  }, [loadMatches]);

  return (
    <section className="w-full">
      <header className="mb-8 md:mb-3">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-accent md:mb-1 md:text-xs">
          <Heart size={16} strokeWidth={2.5} aria-hidden="true" />
          Coy Discover
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl md:text-3xl">
          Your matches
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-charcoal/70 sm:text-base md:mt-1 md:text-sm">
          People who liked you back.
        </p>
      </header>

      {state.status === "loading" && (
        <div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-5"
          role="status"
          aria-live="polite"
        >
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-md border-2 border-charcoal bg-white shadow-hard"
            >
              <div className="aspect-[4/3] border-b-2 border-charcoal bg-input-surface md:aspect-[16/10]" />
              <div className="space-y-3 p-5 md:space-y-2 md:p-4">
                <div className="h-7 w-2/3 rounded-sm border-2 border-charcoal bg-input-surface" />
                <div className="h-5 w-1/3 rounded-sm border-2 border-charcoal bg-input-surface" />
                <div className="h-16 rounded-sm border-2 border-charcoal bg-input-surface" />
              </div>
            </div>
          ))}
          <span className="sr-only">Loading matches…</span>
        </div>
      )}

      {state.status === "error" && (
        <div
          className="mx-auto flex w-full max-w-md flex-col items-center rounded-md border-2 border-charcoal bg-input-surface px-6 py-10 text-center shadow-hard"
          role="alert"
        >
          <SearchX
            size={36}
            strokeWidth={2}
            className="mb-4 text-accent"
            aria-hidden="true"
          />
          <h2 className="text-xl font-bold text-charcoal">
            Couldn&apos;t load your matches
          </h2>
          <p className="mt-2 text-sm leading-6 text-charcoal/70">
            {state.message}
          </p>
          <button
            type="button"
            onClick={() => {
              setState({ status: "loading" });
              void loadMatches().then(setState);
            }}
            className="hard-shadow-control mt-6 flex min-h-12 items-center gap-2 border-2 border-charcoal bg-accent px-5 text-sm font-bold text-charcoal"
          >
            <RefreshCw size={18} strokeWidth={2.25} aria-hidden="true" />
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && state.matches.length === 0 && (
        <div className="mx-auto flex w-full max-w-md flex-col items-center rounded-md border-2 border-charcoal bg-input-surface px-6 py-10 text-center shadow-hard">
          <Heart
            size={36}
            strokeWidth={2}
            className="mb-4 text-accent"
            aria-hidden="true"
          />
          <h2 className="text-xl font-bold text-charcoal">
            No matches just yet
          </h2>
          <p className="mt-2 text-sm leading-6 text-charcoal/70">
            When someone you like likes you back, you&apos;ll find them here.
          </p>
        </div>
      )}

      {state.status === "ready" && state.matches.length > 0 && (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
          {state.matches.map((match) => (
            <li
              key={match.id}
              className="overflow-hidden rounded-md border-2 border-charcoal bg-white shadow-hard"
            >
              <div className="relative aspect-[4/3] border-b-2 border-charcoal bg-input-surface md:aspect-[16/10]">
                <Image
                  src={match.photo}
                  alt={`${match.name}, age ${match.age}`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 md:p-4">
                <h2 className="text-xl font-bold tracking-tight text-charcoal">
                  {match.name}, <span className="text-accent">{match.age}</span>
                </h2>
                {match.city && (
                  <p className="mt-2 text-sm font-semibold text-charcoal/70 md:mt-1">
                    {match.city}
                  </p>
                )}
                {match.bio && (
                  <p className="mt-4 text-sm leading-6 text-charcoal md:mt-2 md:text-xs md:leading-5">
                    {match.bio}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
