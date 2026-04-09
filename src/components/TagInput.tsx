"use client";

import { KeyboardEvent, useMemo, useState } from "react";

type Props = {
  label: string;
  placeholder: string;
  values: string[];
  onChange: (values: string[]) => void;
  suggestions: string[];
};

export default function TagInput({ label, placeholder, values, onChange, suggestions }: Props) {
  const [input, setInput] = useState("");

  const filtered = useMemo(() => {
    const q = input.trim().toLowerCase();
    if (!q) return suggestions.filter((s) => !values.includes(s)).slice(0, 5);
    return suggestions
      .filter((s) => s.toLowerCase().includes(q) && !values.includes(s))
      .slice(0, 5);
  }, [input, suggestions, values]);

  function addTag(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (values.includes(trimmed)) {
      setInput("");
      return;
    }
    onChange([...values, trimmed]);
    setInput("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag(input);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block">{label}</label>
      <input
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={onKeyDown}
        className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
        placeholder={placeholder}
      />
      {filtered.length > 0 && (
        <div className="border border-gray-300 rounded-md">
          {filtered.map((item) => (
            <button
              key={item}
              type="button"
              className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b border-gray-200 last:border-0"
              onClick={() => addTag(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {values.map((item) => (
          <span key={item} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm inline-flex items-center gap-1">
            {item}
            <button type="button" onClick={() => onChange(values.filter((v) => v !== item))}>
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
