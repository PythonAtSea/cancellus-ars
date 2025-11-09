"use client";

import * as React from "react";
import { HexColorPicker, HexColorInput } from "react-colorful";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  className?: string;
}

const colorPallette = [
  "#000000",
  "#40414d",
  "#696e80",
  "#a3b4cc",
  "#ffffff",
  "#36a3d9",
  "#173899",
  "#210a66",
  "#260240",
  "#4b0459",
  "#802671",
  "#b35181",
  "#cc7078",
  "#d99f82",
  "#e6b85c",
  "#cc7333",
  "#a64319",
  "#991717",
  "#731d0c",
  "#592716",
  "#734417",
  "#8c6631",
  "#b39c59",
  "#93a632",
  "#3b801a",
  "#095910",
  "#26402f",
  "#338060",
  "#39bfa9",
  "#ccb4a3",
  "#807669",
  "#4d4a40",
];

export function ColorPicker({ color, onChange, className }: ColorPickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        className="flex items-center gap-2 text-sm font-medium"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div
          className="size-9 border border-border"
          style={{ backgroundColor: color }}
        />
        <span className="font-mono">{color}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 z-10">
          <div className="bg-card border border-border p-4">
            <div className="grid grid-cols-6 gap-2 mb-4">
              {colorPallette.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`aspect-square size-full border border-border ${
                    c === color ? "ring-2 ring-ring" : ""
                  }`}
                  style={{ backgroundColor: c }}
                  onClick={() => onChange(c)}
                />
              ))}
            </div>
            <HexColorPicker
              color={color}
              onChange={onChange}
              className="zero-radius"
            />
            <div className="mt-4">
              <HexColorInput
                prefixed
                color={color}
                onChange={onChange}
                className="w-full bg-input border border-border p-2 font-mono text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
