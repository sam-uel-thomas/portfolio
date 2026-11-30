"use client";

import { useEffect, useRef } from "react";

/**
 * The button on a project in the work section. Colour spreads across it from
 * where the cursor came in, and drains out where it leaves. The button itself
 * holds still.
 *
 * A <span>, not a link, because in the list the whole row is the link. It
 * answers to hover or keyboard focus on the nearest `.group`.
 */

/** The one that leads is solid; the rest are outlined. */
export type ButtonKind = "solid" | "outline";
/** The ground it sits on. */
export type ButtonTone = "light" | "dark";

/**
 * Resting colours, what they turn to once filled, and the fill itself. The
 * filled colours hang off the same attribute that drives the fill, never off
 * :hover, so the words can't end up the colour of what's behind them.
 */
const FACE: Record<ButtonTone, Record<ButtonKind, string>> = {
  light: {
    solid: "border-ink bg-ink text-paper data-[filled]:text-ink",
    outline: "border-ink/40 text-ink data-[filled]:border-ink data-[filled]:text-paper",
  },
  dark: {
    solid: "border-paper bg-paper text-ink data-[filled]:text-paper",
    outline: "border-paper/40 text-paper data-[filled]:border-paper data-[filled]:text-ink",
  },
};
const FILL: Record<ButtonTone, Record<ButtonKind, string>> = {
  light: { solid: "bg-paper", outline: "bg-ink" },
  dark: { solid: "bg-ink", outline: "bg-paper" },
};

const MOVE = "ease-editorial motion-reduce:transition-none";

/** An arrow: across for a page on this site, up and out for another one. */
export function Arrow({ away }: { away: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`block h-3.5 w-3.5 shrink-0 ${away ? "-rotate-45" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M1 8h13M8.5 2.5 14 8l-5.5 5.5" />
    </svg>
  );
}

/** The arrow leaves the way it points, and its twin follows it in. */
export function ArrowSwap({ away }: { away: boolean }) {
  const out = away
    ? "group-hover:translate-x-full group-hover:-translate-y-full group-focus-visible:translate-x-full group-focus-visible:-translate-y-full"
    : "group-hover:translate-x-full group-focus-visible:translate-x-full";
  const from = away ? "-translate-x-full translate-y-full" : "-translate-x-full";
  const home =
    "group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0";
  return (
    <span className="relative block overflow-hidden">
      <span className={`block transition-transform duration-500 ${MOVE} ${out}`}>
        <Arrow away={away} />
      </span>
      <span
        className={`absolute inset-0 block transition-transform delay-75 duration-500 ${MOVE} ${from} ${home}`}
      >
        <Arrow away={away} />
      </span>
    </span>
  );
}

export type Point = { x: number; y: number } | null;

/** Runs `enter` and `leave` as the pointer or focus comes and goes on the group. */
export function useGroupHover(
  ref: React.RefObject<HTMLElement>,
  enter: (node: HTMLElement, point: Point) => void,
  leave: (node: HTMLElement, point: Point) => void,
) {
  const handlers = useRef({ enter, leave });
  useEffect(() => {
    handlers.current = { enter, leave };
  });

  useEffect(() => {
    const node = ref.current;
    const group = node?.closest<HTMLElement>(".group");
    if (!node || !group) return;

    // Where the pointer is, held inside the button. In a list row it arrives
    // well outside, so it's pinned to the edge it came from.
    const pointIn = (event: PointerEvent): Point => {
      const rect = node.getBoundingClientRect();
      return {
        x: Math.min(Math.max(event.clientX - rect.left, 0), rect.width),
        y: Math.min(Math.max(event.clientY - rect.top, 0), rect.height),
      };
    };
    const onEnter = (event: PointerEvent) => handlers.current.enter(node, pointIn(event));
    const onFocus = () => {
      if (group.matches(":focus-visible")) handlers.current.enter(node, null);
    };
    // Losing one of hover and focus isn't leaving while the other holds.
    const onLeave = (event: PointerEvent) => {
      if (!group.matches(":focus-visible")) handlers.current.leave(node, pointIn(event));
    };
    const onBlur = () => {
      if (!group.matches(":hover")) handlers.current.leave(node, null);
    };

    group.addEventListener("pointerenter", onEnter);
    group.addEventListener("pointerleave", onLeave);
    group.addEventListener("focus", onFocus);
    group.addEventListener("blur", onBlur);
    return () => {
      group.removeEventListener("pointerenter", onEnter);
      group.removeEventListener("pointerleave", onLeave);
      group.removeEventListener("focus", onFocus);
      group.removeEventListener("blur", onBlur);
    };
  }, [ref]);
}

export default function WorkButton({
  label,
  away,
  kind,
  tone = "dark",
}: {
  label: string;
  /** Goes to another site, rather than a page on this one. */
  away: boolean;
  kind: ButtonKind;
  tone?: ButtonTone;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  const spread = (node: HTMLElement, point: Point, filled: boolean) => {
    const spot = fill.current;
    if (!spot) return;
    // Wide enough to cover the button from any corner of it. Without a
    // pointer, as on keyboard focus, it comes from the left.
    const size = node.offsetWidth * 2.2;
    spot.style.width = spot.style.height = `${size}px`;
    spot.style.left = `${(point?.x ?? 0) - size / 2}px`;
    spot.style.top = `${(point?.y ?? node.offsetHeight / 2) - size / 2}px`;
    // Settle it in place before it starts to grow.
    void spot.offsetHeight;
    spot.style.transform = `scale(${filled ? 1 : 0})`;
    node.toggleAttribute("data-filled", filled);
  };
  useGroupHover(
    ref,
    (node, point) => spread(node, point, true),
    (node, point) => spread(node, point, false),
  );

  return (
    <span
      ref={ref}
      className={`relative isolate inline-flex h-12 items-center gap-3 overflow-hidden whitespace-nowrap rounded-full border px-6 text-sm font-medium transition-colors duration-500 ${MOVE} ${FACE[tone][kind]}`}
    >
      <span
        ref={fill}
        aria-hidden="true"
        className={`absolute -z-10 scale-0 rounded-full transition-transform duration-700 ${MOVE} ${FILL[tone][kind]}`}
      />
      {label}
      <ArrowSwap away={away} />
    </span>
  );
}
