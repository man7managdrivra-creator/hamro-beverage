"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "./logo";
import { Button } from "@/components/ui/button";
import { AGE_GATE_COOKIE, MIN_AGE } from "@/lib/constants";
import { vibrate } from "@/lib/utils";

function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie.split("; ").find((row) => row.startsWith(`${name}=`))?.split("=")[1];
}

function setCookie(name: string, value: string, days: number) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; samesite=lax`;
}

export function AgeGate() {
  const [verified, setVerified] = useState(true); // default true to avoid SSR flash; corrected in effect
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const cookieOk = getCookie(AGE_GATE_COOKIE) === "1";
    const localOk = typeof window !== "undefined" && window.localStorage.getItem(AGE_GATE_COOKIE) === "1";
    setVerified(cookieOk || localOk);
    setChecked(true);
  }, []);

  function confirmAge() {
    setCookie(AGE_GATE_COOKIE, "1", 30);
    window.localStorage.setItem(AGE_GATE_COOKIE, "1");
    vibrate(15);
    setVerified(true);
  }

  function exit() {
    window.location.href = "https://www.google.com";
  }

  if (!checked || verified) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-forest px-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-gate-title"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #FAF8F2 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative w-full max-w-md rounded-lg border border-cream/15 bg-forest-700/60 p-8 text-center shadow-lift backdrop-blur-sm"
        >
          <div className="mb-6 flex justify-center">
            <Logo dark />
          </div>
          <h1 id="age-gate-title" className="font-display text-xl font-semibold text-cream">
            Are you {MIN_AGE} or older?
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-cream/70">
            HAMRO Beverage sells alcoholic beverages. You must confirm you are of legal drinking
            age to enter this site. Delivery staff may request valid identification at the door.
          </p>
          <div className="mt-7 flex flex-col gap-3">
            <Button size="lg" variant="gold" className="w-full" onClick={confirmAge}>
              I confirm I am {MIN_AGE} or older
            </Button>
            <Button size="lg" variant="ghost" className="w-full text-cream hover:bg-cream/10 hover:text-cream" onClick={exit}>
              Exit
            </Button>
          </div>
          <p className="mt-6 text-xs text-cream/40">
            By entering, you agree to our Terms and Responsible Drinking Policy.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
