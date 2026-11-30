"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@/lib/gsap";
import { inOrder } from "./queue";

type Props = {
  /** Root element of the section (default: <section>). */
  as?: "section" | "footer";
  id?: string;
  className?: string;
  children: ReactNode;
};

type Options = {
  /**
   * Run the setup in the same commit instead of queueing it. Only for the
   * section at the very top of a page, whose first frame must already be in
   * its animated starting state.
   */
  immediate?: boolean;
};

/**
 * Builds the client half of an animated section. The markup stays in a Server
 * Component and is passed in as `children`; only this wrapper (the root
 * element + the GSAP setup) ships to the browser. Selector strings inside
 * `setup` are scoped to the root, and everything it creates (tweens,
 * ScrollTriggers, SplitText) is reverted on unmount. Return a function from
 * `setup` for any extra cleanup (listeners, observers).
 */
export function scoped(setup: (root: HTMLElement) => void | (() => void), { immediate }: Options = {}) {
  return function Scoped({ as: Tag = "section", id, className, children }: Props) {
    const scope = useRef<HTMLElement>(null);
    useGSAP(
      (context) => {
        const root = scope.current;
        if (!root) return;
        if (immediate) return setup(root);
        // context.add keeps the selector scope and registers setup's cleanup for the revert
        return inOrder(() => context.add(() => setup(root)));
      },
      { scope },
    );
    return (
      <Tag ref={scope} id={id} className={className}>
        {children}
      </Tag>
    );
  };
}
