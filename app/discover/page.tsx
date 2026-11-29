"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Heart, RefreshCw, SearchX, UserRound, X } from "lucide-react";
import ProfileCard, {
  type DiscoverProfile,
  type SwipeAction,
} from "../components/ProfileCard";

type FeedResponse = {
  profiles?: DiscoverProfile[];
  error?: string;
};

type FeedState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profiles: DiscoverProfile[] };

type SwipeResponse = {
  success: true;
  matched: boolean;
};

type ApiErrorResponse = {
  error?: string;
};

type SwipeDirection = -1 | 1;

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

function isSwipeResponse(value: unknown): value is SwipeResponse {
  if (!value || typeof value !== "object") return false;

  const response = value as Record<string, unknown>;

  return response.success === true && typeof response.matched === "boolean";
}

function getApiError(value: unknown): string | undefined {
  if (!value || typeof value !== "object") return undefined;

  const response = value as ApiErrorResponse;
  return typeof response.error === "string" ? response.error : undefined;
}

export default function DiscoverPage() {
  const [feed, setFeed] = useState<FeedState>({ status: "loading" });
  const [isProcessing, setIsProcessing] = useState(false);
  const [swipeError, setSwipeError] = useState<string | null>(null);
  const [matchedProfile, setMatchedProfile] =
    useState<DiscoverProfile | null>(null);
  const [exitDirection, setExitDirection] = useState<SwipeDirection>(1);
  const submissionInProgress = useRef(false);
  const submittedProfileIds = useRef(new Set<string>());

  const loadProfiles = useCallback(async (): Promise<FeedState> => {
    try {
      const response = await fetch("/api/feed", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      const body = (await response.json()) as FeedResponse;

      if (!response.ok) {
        throw new Error(body.error ?? "Unable to load profiles.");
      }

      if (!Array.isArray(body.profiles) || !body.profiles.every(isDiscoverProfile)) {
        throw new Error("The feed returned an unexpected response.");
      }

      return { status: "ready", profiles: body.profiles };
    } catch (error) {
      return {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to load profiles.",
      };
    }
  }, []);

  useEffect(() => {
    let active = true;

    void loadProfiles().then((result) => {
      if (active) setFeed(result);
    });

    return () => {
      active = false;
    };
  }, [loadProfiles]);

  const handleSwipe = async (
    profile: DiscoverProfile,
    action: SwipeAction,
  ) => {
    if (
      submissionInProgress.current ||
      submittedProfileIds.current.has(profile.id) ||
      feed.status !== "ready" ||
      feed.profiles[0]?.id !== profile.id
    ) {
      return;
    }

    submissionInProgress.current = true;
    submittedProfileIds.current.add(profile.id);
    setExitDirection(action === "LIKE" ? 1 : -1);
    setIsProcessing(true);
    setSwipeError(null);
    setFeed((current) =>
      current.status === "ready"
        ? {
            ...current,
            profiles: current.profiles.filter(
              (currentProfile) => currentProfile.id !== profile.id,
            ),
          }
        : current,
    );

    try {
      const response = await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: profile.id, action }),
      });
      const body: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getApiError(body) ?? "Your choice could not be saved.",
        );
      }

      if (!isSwipeResponse(body)) {
        throw new Error("The swipe response was unexpected.");
      }

      if (body.matched) setMatchedProfile(profile);
    } catch (error) {
      submittedProfileIds.current.delete(profile.id);
      setFeed((current) =>
        current.status === "ready"
          ? {
              ...current,
              profiles: [
                profile,
                ...current.profiles.filter(
                  (currentProfile) => currentProfile.id !== profile.id,
                ),
              ],
            }
          : { status: "ready", profiles: [profile] },
      );
      setSwipeError(
        error instanceof Error
          ? error.message
          : "Your choice could not be saved. Please try again.",
      );
    } finally {
      submissionInProgress.current = false;
      setIsProcessing(false);
    }
  };

  return (
    <section className="flex h-[calc(100svh-9.5rem)] min-h-0 w-full flex-col md:block md:h-[calc(100vh-10rem)]">
      <header className="mb-5 text-center sm:text-left md:mb-4">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent sm:text-sm md:text-xs">
          Discover
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-4xl md:text-3xl">
          Find someone interesting
        </h1>
      </header>

      <div className="flex w-full min-h-0 flex-1 flex-col items-center justify-center md:flex-none md:justify-start">
        {feed.status === "loading" && (
          <div
            className="w-full max-w-md overflow-hidden rounded-md border-2 border-charcoal bg-white shadow-hard"
            role="status"
            aria-live="polite"
          >
            <div className="aspect-[4/3] border-b-2 border-charcoal bg-input-surface" />
            <div className="space-y-4 p-5 sm:p-6">
              <div className="h-8 w-2/3 rounded-sm border-2 border-charcoal bg-input-surface" />
              <div className="h-5 w-1/3 rounded-sm border-2 border-charcoal bg-input-surface" />
              <div className="h-20 w-full rounded-sm border-2 border-charcoal bg-input-surface" />
              <span className="block text-center text-sm font-semibold text-charcoal">
                Loading profiles…
              </span>
            </div>
          </div>
        )}

        {feed.status === "error" && (
          <div
            className="flex w-full max-w-md flex-col items-center rounded-md border-2 border-charcoal bg-input-surface px-6 py-10 text-center shadow-hard"
            role="alert"
          >
            <SearchX
              size={36}
              strokeWidth={2}
              className="mb-4 text-accent"
              aria-hidden="true"
            />
            <h2 className="text-xl font-bold text-charcoal">
              Couldn&apos;t load Discover
            </h2>
            <p className="mt-2 text-sm leading-6 text-charcoal/70">
              {feed.message}
            </p>
            <button
              type="button"
              onClick={() => {
                setFeed({ status: "loading" });
                void loadProfiles().then(setFeed);
              }}
              className="hard-shadow-control mt-6 flex min-h-12 items-center gap-2 border-2 border-charcoal bg-accent px-5 text-sm font-bold text-charcoal"
            >
              <RefreshCw size={18} strokeWidth={2.25} aria-hidden="true" />
              Try again
            </button>
          </div>
        )}

        {swipeError && (
          <p
            className="mb-5 w-full max-w-md rounded-md border-2 border-charcoal bg-input-surface px-4 py-3 text-sm font-semibold text-charcoal"
            role="alert"
          >
            {swipeError} Your profile is back so you can try again.
          </p>
        )}

        {feed.status === "ready" && feed.profiles.length === 0 && (
          isProcessing ? (
            <div className="w-full max-w-md rounded-md border-2 border-charcoal bg-input-surface px-6 py-10 text-center shadow-hard">
              <p className="text-sm font-semibold text-charcoal" role="status">
                Saving your choice…
              </p>
            </div>
          ) : (
            <div className="flex w-full max-w-md flex-col items-center rounded-md border-2 border-charcoal bg-input-surface px-6 py-10 text-center shadow-hard">
              <UserRound
                size={36}
                strokeWidth={2}
                className="mb-4 text-accent"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold text-charcoal">
                You&apos;ve reached the end
              </h2>
              <p className="mt-2 text-sm leading-6 text-charcoal/70">
                There are no new profiles in your feed right now.
              </p>
            </div>
          )
        )}

        <AnimatePresence mode="wait" custom={exitDirection}>
          {feed.status === "ready" && feed.profiles.length > 0 && (
            <ProfileCard
              key={feed.profiles[0].id}
              profile={feed.profiles[0]}
              isProcessing={isProcessing}
              onSwipe={(action) => void handleSwipe(feed.profiles[0], action)}
            />
          )}
        </AnimatePresence>
      </div>

      {matchedProfile && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-charcoal/60 p-5"
          role="presentation"
          onClick={() => setMatchedProfile(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="match-title"
            className="relative w-full max-w-sm rounded-md border-2 border-charcoal bg-white px-6 py-10 text-center shadow-hard"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMatchedProfile(null)}
              className="hard-shadow-control absolute right-3 top-3 flex size-10 items-center justify-center border-2 border-charcoal bg-white text-charcoal"
              aria-label="Close match message"
            >
              <X size={20} aria-hidden="true" />
            </button>
            <Heart
              size={42}
              strokeWidth={2.25}
              className="mx-auto mb-4 fill-accent text-accent"
              aria-hidden="true"
            />
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-accent">
              It&apos;s a match
            </p>
            <h2
              id="match-title"
              className="text-2xl font-bold tracking-tight text-charcoal"
            >
              You and {matchedProfile.name} like each other!
            </h2>
          </section>
        </div>
      )}
    </section>
  );
}
