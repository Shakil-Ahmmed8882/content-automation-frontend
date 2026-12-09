"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import HeroVisual from "./HeroVisual";
import { MarketingAction } from "./MarketingAction";

export default function Hero() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="home-hero relative isolate">
      <HeroVisual />
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="home-hero-copy"
      >
        <span className="home-hero-eyebrow">
          <span aria-hidden="true" />
          Publish to LinkedIn and Facebook Pages
        </span>

        <h1>
          One post.
          <br />
          Every platform.
        </h1>
        <p>
          Compose a post a single time, pick where it goes, and ship it with one
          click. Every publish is tracked, and anything that fails can be
          retried — without rewriting a word.
        </p>

        <div className="home-hero-actions">
          <MarketingAction className="home-hero-primary" />
          <Button
            asChild
            size="pill"
            variant="outline"
            className="home-hero-secondary"
          >
            <Link href="#how-it-works">See how it works</Link>
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
