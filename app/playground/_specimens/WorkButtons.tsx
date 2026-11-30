"use client";

import { useRef } from "react";
import { TransitionLink } from "@/components/PageTransition";
import WorkButton, { Arrow, ArrowSwap, useGroupHover } from "@/components/WorkButton";
import type { Project } from "@/content/site";
import { prefersReducedMotion } from "@/lib/motion";
import { RollText } from "./RollText";

/**
 * Five moving buttons for the work section, each shown both ways it would be
 * used: solid on the lead project, outlined on a row in the list. B was picked,
 * and is now components/WorkButton.tsx.
 *
 * A button is a <span>, not a link, because in the list the whole row is the
 * link. They all answer to hover or focus on the nearest `.group`.
 */

type Kind = "solid" | "outline";
type ButtonProps = { label: string; away: boolean; kind: Kind; image?: string };

const MOVE = "ease-editorial motion-reduce:transition-none";

/** Resting colours, and what they turn to once the fill has come in. */
const FACE: Record<Kind, string> = {
  solid: "border-paper bg-paper text-ink group-hover:text-paper group-focus-visible:text-paper",
  outline:
    "border-paper/40 text-paper group-hover:border-paper group-hover:text-ink group-focus-visible:border-paper group-focus-visible:text-ink",
};
const FILL: Record<Kind, string> = { solid: "bg-ink", outline: "bg-paper" };

/** For the buttons that keep their colours. */
const STILL: Record<Kind, string> = {
  solid: "border-paper bg-paper text-ink",
  outline:
    "border-paper/40 text-paper group-hover:border-paper group-focus-visible:border-paper",
};

const BASE = `relative isolate inline-flex h-12 items-center overflow-hidden whitespace-nowrap border px-6 text-sm font-medium duration-500 ${MOVE}`;

/** A: a curved fill swells up from below, and leaves through the top. */
function Tide({ label, away, kind }: ButtonProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const state = useRef<"out" | "in" | "leaving">("out");

  useGroupHover(
    ref,
    () => {
      const node = fill.current;
      if (!node || state.current === "in") return;
      // Only start from below if it isn't still on its way out of the top.
      if (state.current === "out") {
        node.style.transition = "none";
        node.style.transform = "translateY(90%)";
        void node.offsetHeight;
      }
      state.current = "in";
      node.style.transition = prefersReducedMotion() ? "none" : "";
      node.style.transform = "translateY(0)";
    },
    () => {
      const node = fill.current;
      if (!node || state.current === "out") return;
      state.current = prefersReducedMotion() ? "out" : "leaving";
      node.style.transform = "translateY(-90%)";
    },
  );

  return (
    <span ref={ref} className={`${BASE} gap-3 transition-colors ${FACE[kind]}`}>
      <span
        ref={fill}
        aria-hidden="true"
        onTransitionEnd={() => {
          if (state.current === "leaving") state.current = "out";
        }}
        className={`absolute -inset-x-[10%] -top-1/4 -z-10 h-[150%] translate-y-[90%] rounded-[50%/20%] transition-transform duration-700 ease-editorial ${FILL[kind]}`}
      />
      {label}
      <ArrowSwap away={away} />
    </span>
  );
}

/** C: the arrow tile folds away on the right and opens again on the left. */
function Relay({ label, away, kind }: ButtonProps) {
  const face = kind === "solid" ? "bg-paper text-ink" : "border border-paper/40 text-paper";
  const tile = `absolute top-0 grid h-12 w-12 place-items-center transition-transform duration-500 ${MOVE} ${face}`;
  return (
    <span className="relative inline-flex h-12 whitespace-nowrap pr-[3.25rem] text-sm font-medium">
      <span
        className={`${tile} left-0 origin-left scale-0 group-hover:scale-100 group-focus-visible:scale-100`}
      >
        <Arrow away={away} />
      </span>
      <span
        className={`inline-flex items-center px-6 transition-transform duration-500 ${MOVE} group-hover:translate-x-[3.25rem] group-focus-visible:translate-x-[3.25rem] ${face}`}
      >
        {label}
      </span>
      <span
        className={`${tile} right-0 origin-right group-hover:scale-0 group-focus-visible:scale-0`}
      >
        <Arrow away={away} />
      </span>
    </span>
  );
}

/** D: the letters roll over in a wave while square corners round into a pill. */
function Roll({ label, away, kind }: ButtonProps) {
  return (
    <span
      className={`${BASE} gap-3 rounded-none transition-[border-radius,border-color] group-hover:rounded-[1.5rem] group-focus-visible:rounded-[1.5rem] ${STILL[kind]}`}
    >
      <RollText text={label} stagger={14} />
      <ArrowSwap away={away} />
    </span>
  );
}

/** E: the button opens, and the project is inside it. */
function Peek({ label, away, kind, image }: ButtonProps) {
  return (
    <span className={`${BASE} transition-colors ${STILL[kind]}`}>
      {label}
      <span
        className={`mx-1.5 block h-8 w-0 overflow-hidden transition-[width,margin] duration-700 ${MOVE} group-hover:mx-3 group-hover:w-14 group-focus-visible:mx-3 group-focus-visible:w-14`}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            className={`h-8 w-14 max-w-none scale-150 object-cover object-top transition-transform duration-1000 ${MOVE} group-hover:scale-100 group-focus-visible:scale-100`}
          />
        ) : null}
      </span>
      <ArrowSwap away={away} />
    </span>
  );
}

const VARIANTS: {
  key: string;
  name: string;
  note: string;
  Button: React.ComponentType<ButtonProps>;
}[] = [
  {
    key: "A",
    name: "Rising tide",
    note: "A curved fill swells up from below. When you leave, it carries on out of the top instead of going back the way it came.",
    Button: Tide,
  },
  {
    key: "B",
    name: "Ink spread",
    note: "Ink spreads from the exact point the cursor enters and drains out where it leaves. The button itself holds still.",
    Button: WorkButton,
  },
  {
    key: "C",
    name: "Arrow relay",
    note: "The arrow tile folds away on the right, the label slides across, and the tile opens again on the left.",
    Button: Relay,
  },
  {
    key: "D",
    name: "Letter roll",
    note: "The letters roll over in a wave, the arrow is replaced by its twin, and the square corners round into a pill.",
    Button: Roll,
  },
  {
    key: "E",
    name: "Peek",
    note: "The button opens up and a small picture of the project slides into view before you click.",
    Button: Peek,
  },
];

export default function WorkButtons({ lead, row }: { lead: Project; row: Project }) {
  return (
    <div className="rounded-t-[1.75rem] bg-ink px-5 py-10 text-paper md:rounded-t-[2.5rem] md:px-12 md:py-14">
      {VARIANTS.map(({ key, name, note, Button }) => (
        <div
          key={key}
          className="grid grid-cols-1 gap-y-8 border-t border-paper/15 py-10 lg:grid-cols-12 lg:items-center lg:gap-x-5"
        >
          <div className="lg:col-span-4">
            <p className="text-2xl font-bold tracking-tight">
              <span className="mr-3 text-paper/50">{key}</span>
              {name}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/70">{note}</p>
          </div>

          <div className="lg:col-span-4">
            <p className="u-label mb-4 text-paper/60">{lead.title}</p>
            <TransitionLink
              href={lead.caseStudy ? `/work/${lead.caseStudy.slug}` : "/"}
              label={lead.title}
              className="group inline-flex"
            >
              <Button label="Read the case study" away={false} kind="solid" image={lead.image} />
            </TransitionLink>
          </div>

          {/* The whole row is the link, as it is in the list. */}
          <a
            href={row.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-wrap items-center justify-between gap-5 border-y border-paper/15 py-6 lg:col-span-4"
          >
            <span className="text-2xl font-bold tracking-tightest">{row.title}</span>
            <Button label="Visit the site" away kind="outline" image={row.image} />
          </a>
        </div>
      ))}
    </div>
  );
}
