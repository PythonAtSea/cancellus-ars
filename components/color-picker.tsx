"use client";

import * as React from "react";
import { HexColorPicker, HexColorInput } from "react-colorful";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  className?: string;
}

export function ColorPicker({ color, onChange, className }: ColorPickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className={cn("relative", className)}>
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
            <HexColorPicker color={color} onChange={onChange} className="" />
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
