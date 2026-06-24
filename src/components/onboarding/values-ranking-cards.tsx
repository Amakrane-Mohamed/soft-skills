"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { AUDIT_VALUES, getValueLabelById } from "@/lib/assessments/candidate-audit-data";
import type { Locale } from "@/lib/onboarding/types";

type ValuesRankingCardsProps = {
  locale: Locale;
  orderedValues: string[];
  onReorder: (next: string[]) => void;
};

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function ValuesRankingCards({
  locale,
  orderedValues,
  onReorder,
}: ValuesRankingCardsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const positionsRef = useRef<Map<string, DOMRect>>(new Map());
  const [entered, setEntered] = useState(false);
  const [pulseId, setPulseId] = useState<string | null>(null);

  useLayoutEffect(() => {
    const root = listRef.current;
    if (!root) return;

    const items = root.querySelectorAll<HTMLElement>("[data-value-id]");
    items.forEach((el) => {
      const id = el.dataset.valueId;
      if (!id) return;

      const prev = positionsRef.current.get(id);
      const rect = el.getBoundingClientRect();

      if (prev) {
        const dy = prev.top - rect.top;
        if (Math.abs(dy) > 1) {
          el.style.transform = `translateY(${dy}px)`;
          el.style.transition = "transform 0s";
          requestAnimationFrame(() => {
            el.style.transition =
              "transform 0.42s cubic-bezier(0.34, 1.2, 0.64, 1), box-shadow 0.25s ease, border-color 0.25s ease";
            el.style.transform = "";
          });
        }
      }

      positionsRef.current.set(id, rect);
    });
  }, [orderedValues]);

  useLayoutEffect(() => {
    const t = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(t);
  }, []);

  function handleMove(from: number, to: number) {
    const movedId = orderedValues[from];
    const wasTop5 = from < AUDIT_VALUES.rankCount;
    const willBeTop5 = to < AUDIT_VALUES.rankCount;
    onReorder(moveItem(orderedValues, from, to));

    if (!wasTop5 && willBeTop5) {
      setPulseId(movedId);
      window.setTimeout(() => setPulseId(null), 520);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div ref={listRef} className="flex flex-col gap-2.5">
        {orderedValues.map((valueId, index) => {
          const isTop5 = index < AUDIT_VALUES.rankCount;
          const isPulsing = pulseId === valueId;

          return (
            <div
              key={valueId}
              data-value-id={valueId}
              style={{
                transitionDelay: entered ? "0ms" : `${index * 45}ms`,
              }}
              className={[
                "group relative flex items-center gap-3 rounded-xl border px-3 py-3 sm:px-4",
                "transition-[opacity,transform,box-shadow,border-color,background-color] duration-500 ease-out",
                entered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                isTop5
                  ? "border-[#14415F]/35 bg-gradient-to-r from-[#F0F7FB] to-white shadow-[0_4px_18px_rgba(20,65,95,0.08)]"
                  : "border-[#E2E8F0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)]",
                isPulsing ? "scale-[1.02] shadow-[0_8px_24px_rgba(20,65,95,0.16)]" : "",
                "hover:border-[#14415F]/45 hover:shadow-[0_6px_20px_rgba(20,65,95,0.1)]",
              ].join(" ")}
            >
              <div
                className={[
                  "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-colors duration-300",
                  isTop5
                    ? "bg-[#14415F] text-white shadow-[0_2px_8px_rgba(20,65,95,0.25)]"
                    : "bg-[#F1F5F9] text-[#64748B]",
                ].join(" ")}
              >
                {index + 1}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#18181B] sm:text-base">
                  {getValueLabelById(valueId, locale)}
                </p>
                {isTop5 ? (
                  <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-[#236EA0]">
                    {locale === "fr" ? "Valeur prioritaire" : "Priority value"}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 flex-col gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, index - 1)}
                  aria-label={locale === "fr" ? "Monter" : "Move up"}
                  className={[
                    "flex size-8 items-center justify-center rounded-lg border text-sm font-semibold transition-all duration-200",
                    "disabled:cursor-not-allowed disabled:opacity-25",
                    "border-[#CBD5E1] bg-white text-[#334155]",
                    "enabled:hover:border-[#14415F] enabled:hover:bg-[#F0F7FB] enabled:hover:text-[#14415F]",
                    "enabled:active:scale-90",
                  ].join(" ")}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={index >= orderedValues.length - 1}
                  onClick={() => handleMove(index, index + 1)}
                  aria-label={locale === "fr" ? "Descendre" : "Move down"}
                  className={[
                    "flex size-8 items-center justify-center rounded-lg border text-sm font-semibold transition-all duration-200",
                    "disabled:cursor-not-allowed disabled:opacity-25",
                    "border-[#CBD5E1] bg-white text-[#334155]",
                    "enabled:hover:border-[#14415F] enabled:hover:bg-[#F0F7FB] enabled:hover:text-[#14415F]",
                    "enabled:active:scale-90",
                  ].join(" ")}
                >
                  ↓
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-[#64748B]">
        {locale === "fr"
          ? "Utilisez les flèches pour classer vos 5 valeurs principales — les 5 premières cartes comptent."
          : "Use the arrows to rank your top 5 values — the first 5 cards count."}
      </p>
    </div>
  );
}
