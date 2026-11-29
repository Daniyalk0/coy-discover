"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";

const steps = [
  { number: "01", label: "Meet one person at a time" },
  { number: "02", label: "Follow your curiosity" },
  { number: "03", label: "See where it goes" },
];

export default function Home() {
  const reduceMotion = useReducedMotion();
  const duration = reduceMotion ? 0 : 0.45;

  return (
    <section className="my-auto grid w-full items-center gap-12 py-8 md:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)] md:gap-16 md:py-8">
      <div className="max-w-3xl">
        <motion.p
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration, ease: "easeOut" }}
          className="mb-6 inline-flex items-center gap-2 rounded-md border-2 border-charcoal bg-input-surface px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] text-charcoal sm:text-sm"
        >
          <Sparkles size={16} className="text-accent" aria-hidden="true" />
          Curious people, start here
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration, delay: reduceMotion ? 0 : 0.08, ease: "easeOut" }}
          className="text-5xl font-bold leading-[1.04] tracking-[-0.055em] text-charcoal sm:text-6xl md:text-6xl lg:text-7xl xl:text-8xl"
        >
          Discover people{" "}
          <span className="relative isolate inline-block">
            worth knowing.
            <span
              className="absolute -bottom-1 left-0 -z-10 h-3 w-full bg-accent sm:-bottom-2 sm:h-4"
              aria-hidden="true"
            />
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration, delay: reduceMotion ? 0 : 0.16, ease: "easeOut" }}
          className="mt-7 max-w-xl text-base leading-7 text-charcoal/75 sm:text-lg sm:leading-8"
        >
          A more human way to meet. Explore one profile at a time, swipe when
          you feel a spark, and find the people you want to know better.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration, delay: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
          className="mt-9 flex flex-col items-start gap-6 sm:flex-row sm:items-center"
        >
          <Link
            href="/discover"
            className="hard-shadow-control inline-flex min-h-14 items-center justify-center gap-3 border-2 border-charcoal bg-accent px-6 text-base font-bold text-charcoal sm:px-7"
          >
            Start Discovering
            <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
          </Link>
          <Link
            href="/matches"
            className="inline-flex items-center gap-2 py-2 text-sm font-bold text-charcoal underline decoration-2 decoration-accent underline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
          >
            See your matches
            <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </motion.div>
      </div>

      <motion.aside
        initial={{ opacity: 0, x: reduceMotion ? 0 : 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration, delay: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
        aria-label="How Coy Discover works"
        className="w-full rounded-md border-2 border-charcoal bg-input-surface p-5 shadow-hard sm:p-7"
      >
        <div className="mb-8 flex items-center justify-between border-b-2 border-charcoal pb-4">
          <span className="text-sm font-bold uppercase tracking-[0.12em] text-charcoal">
            A little more human
          </span>
          <span className="text-sm font-bold text-accent">COY / 01</span>
        </div>
        <ol className="space-y-5">
          {steps.map(({ number, label }) => (
            <li key={number} className="flex items-start gap-4">
              <span className="pt-0.5 font-mono text-sm font-bold text-accent">
                {number}
              </span>
              <span className="text-lg font-semibold leading-7 text-charcoal sm:text-xl">
                {label}
              </span>
            </li>
          ))}
        </ol>
        <div
          className="mt-8 h-2 w-20 border-2 border-charcoal bg-accent"
          aria-hidden="true"
        />
      </motion.aside>
    </section>
  );
}
