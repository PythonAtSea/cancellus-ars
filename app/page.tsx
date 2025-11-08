"use client";

import { useState } from "react";
import { Eraser, Pen, SquareDashed } from "../components/icons";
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
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);

  const getCellCoords = (id: number) => {
    return {
      row: Math.floor(id / COLS),
      col: id % COLS,
    };
  };

  const getSelectedCells = (startId: number, endId: number) => {
    const start = getCellCoords(startId);
    const end = getCellCoords(endId);

    const minRow = Math.min(start.row, end.row);
    const maxRow = Math.max(start.row, end.row);
    const minCol = Math.min(start.col, end.col);
    const maxCol = Math.max(start.col, end.col);

    const selectedCells: number[] = [];
    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        selectedCells.push(row * COLS + col);
      }
    }
    return selectedCells;
  };

  const getSelectionBounds = (selectedCells: number[]) => {
    if (!selectedCells || selectedCells.length === 0) return null;

    const coords = selectedCells.map((id) => getCellCoords(id));
    const minRow = Math.min(...coords.map((c) => c.row));
    const maxRow = Math.max(...coords.map((c) => c.row));
    const minCol = Math.min(...coords.map((c) => c.col));
    const maxCol = Math.max(...coords.map((c) => c.col));

    return { minRow, maxRow, minCol, maxCol };
  };

  const getCellBorderClasses = (cellId: number) => {
    if (!selection || !selection.includes(cellId)) {
      return "border-border border";
    }

    const bounds = getSelectionBounds(selection);
    if (!bounds) return "border-border border";

    const { minRow, maxRow, minCol, maxCol } = bounds;
    const coords = getCellCoords(cellId);

    const isTop = coords.row === minRow;
    const isBottom = coords.row === maxRow;
    const isLeft = coords.col === minCol;
    const isRight = coords.col === maxCol;

    const borders = [];
    if (isTop) borders.push("border-t-green-500 border-t-2");
    if (isBottom) borders.push("border-b-green-500 border-b-2");
    if (isLeft) borders.push("border-l-green-500 border-l-2");
    if (isRight) borders.push("border-r-green-500 border-r-2");

    if (!isTop) borders.push("border-t-border");
    if (!isBottom) borders.push("border-b-border");
    if (!isLeft) borders.push("border-l-border");
    if (!isRight) borders.push("border-r-border");

    return `border ${borders.join(" ")}`;
  };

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
    if (tool === "pen") {
      if (event.button === 0) {
        const color = primaryColor;
        setCurrentColor(color);
        setCurrentButton(0);
        if (!selection || selection.includes(id)) {
          handleCellColor(id, color);
        }
      } else if (event.button === 2) {
        event.preventDefault();
        const color = secondaryColor;
        setCurrentColor(color);
        setCurrentButton(2);
        if (!selection || selection.includes(id)) {
          handleCellColor(id, color);
        }
      }
    } else if (tool === "eraser") {
      const color = "transparent";
      setCurrentColor(color);
      setCurrentButton(event.button);
      if (!selection || selection.includes(id)) {
        handleCellColor(id, color);
      }
    } else if (tool === "select") {
      setSelectionStart(id);
      setSelectionEnd(id);
      setSelection([id]);
    }
  };

  const handleCellMouseEnter = (id: number) => {
    if (isMouseDown && currentButton !== null) {
      if (tool === "pen" || tool === "eraser") {
        if (!selection || selection.includes(id)) {
          handleCellColor(id, currentColor);
        }
      }
    } else if (isMouseDown && tool === "select" && selectionStart !== null) {
      setSelectionEnd(id);
      setSelection(getSelectedCells(selectionStart, id));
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
              onClick={() => {
                setTool("pen");
              }}
            >
              Pen <Pen className="inline-block" />
            </button>
            <button
              className={`border border-border p-2 ${
                tool === "eraser" ? "bg-border" : ""
              }`}
              onClick={() => {
                setTool("eraser");
              }}
            >
              Eraser <Eraser className="inline-block" />
            </button>
            <button
              className={`border border-border p-2 ${
                tool === "select" ? "bg-border" : ""
              }`}
              onClick={() => {
                setTool("select");
                setSelection(null);
                setSelectionStart(null);
                setSelectionEnd(null);
              }}
            >
              <SquareDashed className="inline-block" /> Select
            </button>
            {selection && (
              <>
                <button
                  className="border border-border p-2 bg-red-700 hover:bg-red-500"
                  onClick={() => {
                    setSelection(null);
                    setSelectionStart(null);
                    setSelectionEnd(null);
                  }}
                >
                  Clear
                </button>
              </>
            )}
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
          if (
            tool === "select" &&
            selectionStart !== null &&
            selectionEnd !== null
          ) {
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {cells.map((cell) => (
          <button
            onMouseDown={(event) => handleCellMouseDown(cell.id, event)}
            onMouseEnter={() => handleCellMouseEnter(cell.id)}
            key={cell.id}
            className={`w-8 h-8 flex items-center justify-center ${getCellBorderClasses(
              cell.id
            )}`}
            style={{ backgroundColor: cell.color }}
          ></button>
        ))}
      </div>
    </div>
  );
}
