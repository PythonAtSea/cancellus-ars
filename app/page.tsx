"use client";

import { useState } from "react";
import { Eraser, Pen } from "../components/icons";
import { ColorPicker } from "@/components/color-picker";

export default function Home() {
  const ROWS = 16;
  const COLS = 16;
  const [cells, setCells] = useState(
    Array.from({ length: ROWS * COLS }).map((_, index) => ({
      id: index,
      color: "transparent",
    }))
  );
  const [tool, setTool] = useState("pen");
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [primaryColor, setPrimaryColor] = useState("#FF0000");
  const [secondaryColor, setSecondaryColor] = useState("#0000FF");
  const [currentColor, setCurrentColor] = useState("transparent");
  const [currentButton, setCurrentButton] = useState<number | null>(null);
  const [selection, setSelection] = useState<number[] | null>(null);

  const handleCellColor = (id: number, color: string) => {
    setCells((prevCells) =>
      prevCells.map((cell) =>
        cell.id === id
          ? {
              ...cell,
              color: color,
            }
          : cell
      )
    );
  };

  const handleCellMouseDown = (id: number, event: React.MouseEvent) => {
    setIsMouseDown(true);
    if (event.button === 0) {
      const color = tool === "pen" ? primaryColor : "transparent";
      setCurrentColor(color);
      setCurrentButton(0);
      handleCellColor(id, color);
    } else if (event.button === 2) {
      event.preventDefault();
      const color = tool === "pen" ? secondaryColor : "transparent";
      setCurrentColor(color);
      setCurrentButton(2);
      handleCellColor(id, color);
    }
  };

  const handleCellMouseEnter = (id: number) => {
    if (isMouseDown && currentButton !== null) {
      handleCellColor(id, currentColor);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h2 className="text-lg font-semibold mb-2">Tools:</h2>
          <div className="border border-border p-4 flex flex-row align-middle gap-2 mb-6">
            <button
              className={`border border-border p-2 ${
                tool === "pen" ? "bg-border" : ""
              }`}
              onClick={() => setTool("pen")}
            >
              Pen <Pen className="inline-block" />
            </button>
            <button
              className={`border border-border p-2 ${
                tool === "eraser" ? "bg-border" : ""
              }`}
              onClick={() => setTool("eraser")}
            >
              Eraser <Eraser className="inline-block" />
            </button>
          </div>
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-2">Colors:</h2>
          <div className="border border-border p-4 flex flex-row align-middle gap-2 mb-6">
            <div>
              <label className="block text-sm mb-1">Primary:</label>
              <ColorPicker color={primaryColor} onChange={setPrimaryColor} />
            </div>
            <div>
              <label className="block text-sm mb-1">Secondary:</label>
              <ColorPicker
                color={secondaryColor}
                onChange={setSecondaryColor}
              />
            </div>
          </div>
        </div>
      </div>
      <div
        className="grid gap-0 checkered border-2 border-border"
        style={{
          gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
          width: "fit-content",
        }}
        onMouseLeave={() => {
          setIsMouseDown(false);
          setCurrentButton(null);
        }}
        onMouseUp={() => {
          setIsMouseDown(false);
          setCurrentButton(null);
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {cells.map((cell) => (
          <button
            onMouseDown={(event) => handleCellMouseDown(cell.id, event)}
            onMouseEnter={() => handleCellMouseEnter(cell.id)}
            key={cell.id}
            className="w-8 h-8 flex items-center justify-center"
            style={{ backgroundColor: cell.color }}
          ></button>
        ))}
      </div>
    </div>
  );
}
