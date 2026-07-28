"use client";

import { useState } from "react";
import type { ActivityInput } from "@/lib/types";
import { templatesFor } from "@/lib/templates";
import { useI18n } from "./LocaleProvider";

interface TemplatePickerProps {
  onStart: (selected: ActivityInput[]) => void;
}

/** 初回起動時のテンプレート選択画面 */
export default function TemplatePicker({ onStart }: TemplatePickerProps) {
  const { s, locale } = useI18n();
  const templates = templatesFor(locale);
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set([0, 1, 2, 3]),
  );

  const toggle = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">
      <div className="text-center">
        <p aria-hidden="true" className="text-5xl">⏱️</p>
        <h1 className="mt-3 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {s.templateTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {s.templateTagline1}
          <br />
          {s.templateTagline2}
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{s.templateLegend}</legend>
        {templates.map((template, i) => (
          <label
            key={template.name}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-4 transition has-focus-visible:outline-2 has-focus-visible:outline-indigo-500 ${
              selected.has(i)
                ? "border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-500/10"
                : "border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            }`}
          >
            <input
              type="checkbox"
              checked={selected.has(i)}
              onChange={() => toggle(i)}
              className="size-5 accent-indigo-600"
            />
            <span aria-hidden="true" className="text-xl">{template.icon}</span>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {template.name}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => onStart(templates.filter((_, i) => selected.has(i)))}
          disabled={selected.size === 0}
          className="min-h-12 rounded-xl bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {s.startWithSelected(selected.size)}
        </button>
        <button
          type="button"
          onClick={() => onStart([])}
          className="min-h-12 rounded-xl px-4 font-medium text-zinc-600 transition hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          {s.startEmpty}
        </button>
      </div>
    </section>
  );
}
