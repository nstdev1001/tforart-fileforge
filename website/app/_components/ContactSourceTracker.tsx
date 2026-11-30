"use client";

import { installContactSourceTracking } from "@/app/_lib/contactSource";
import { useEffect } from "react";

/** Adds the current page (`?from=`) to contact links when they are used. */
export default function ContactSourceTracker() {
  useEffect(() => installContactSourceTracking(), []);
  return null;
}
