"use client";

import { useState } from "react";
import {
  ArrowsOppositeDirectionX,
  Eraser,
  MediaStop,
  Pen,
  SquareDashed,
} from "../components/icons";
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
  const [primaryColor, setPrimaryColor] = useState("#991717");
  const [secondaryColor, setSecondaryColor] = useState("#210a66");
  const [currentColor, setCurrentColor] = useState("transparent");
  const [currentButton, setCurrentButton] = useState<number | null>(null);
  const [selection, setSelection] = useState<number[] | null>(null);
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);
  const [rectangleStart, setRectangleStart] = useState<number | null>(null);
  const [rectanglePreview, setRectanglePreview] = useState<number[] | null>(
    null
  );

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

  const getHoverStyle = (
    tool: string,
    currentColor: string,
    primaryColor: string
  ) => {
    if (tool === "pen") {
      return {
        backgroundColor:
          currentColor === "transparent" ? primaryColor : currentColor,
      };
    } else if (tool === "eraser") {
      return {
        backgroundColor: "transparent",
      };
    }
    return {};
  };

  const getCellBorderStyles = (cellId: number) => {
    if (rectanglePreview && rectanglePreview.includes(cellId)) {
      const bounds = getSelectionBounds(rectanglePreview);
      if (!bounds) return {};

      const { minRow, maxRow, minCol, maxCol } = bounds;
      const coords = getCellCoords(cellId);

      const isTop = coords.row === minRow;
      const isBottom = coords.row === maxRow;
      const isLeft = coords.col === minCol;
      const isRight = coords.col === maxCol;

      const borderColor =
        currentColor === "transparent" ? "var(--border)" : currentColor;
      const baseBorderColor = "var(--border)";

      return {
        borderTop: isTop
          ? `2px solid ${borderColor}`
          : `1px solid ${baseBorderColor}`,
        borderBottom: isBottom
          ? `2px solid ${borderColor}`
          : `1px solid ${baseBorderColor}`,
        borderLeft: isLeft
          ? `2px solid ${borderColor}`
          : `1px solid ${baseBorderColor}`,
        borderRight: isRight
          ? `2px solid ${borderColor}`
          : `1px solid ${baseBorderColor}`,
      };
    }

    if (!selection || !selection.includes(cellId)) {
      return {};
    }

    const bounds = getSelectionBounds(selection);
    if (!bounds) return {};

    const { minRow, maxRow, minCol, maxCol } = bounds;
    const coords = getCellCoords(cellId);

    const isTop = coords.row === minRow;
    const isBottom = coords.row === maxRow;
    const isLeft = coords.col === minCol;
    const isRight = coords.col === maxCol;

    const greenColor = "rgb(34, 197, 94)";
    const baseBorderColor = "var(--border)";

    return {
      borderTop: isTop
        ? `2px solid ${greenColor}`
        : `1px solid ${baseBorderColor}`,
      borderBottom: isBottom
        ? `2px solid ${greenColor}`
        : `1px solid ${baseBorderColor}`,
      borderLeft: isLeft
        ? `2px solid ${greenColor}`
        : `1px solid ${baseBorderColor}`,
      borderRight: isRight
        ? `2px solid ${greenColor}`
        : `1px solid ${baseBorderColor}`,
    };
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
    } else if (tool === "rectangle") {
      setRectangleStart(id);
      setRectanglePreview([id]);
      if (event.button === 0) {
        setCurrentColor(primaryColor);
        setCurrentButton(0);
      } else if (event.button === 2) {
        event.preventDefault();
        setCurrentColor(secondaryColor);
        setCurrentButton(2);
      }
    }
  };

  const handleCellMouseEnter = (id: number) => {
    if (isMouseDown && currentButton !== null) {
      if (tool === "pen" || tool === "eraser") {
        if (!selection || selection.includes(id)) {
          handleCellColor(id, currentColor);
        }
      } else if (tool === "rectangle" && rectangleStart !== null) {
        let rectangleCells = getSelectedCells(rectangleStart, id);
        if (selection && selection.length > 0) {
          rectangleCells = rectangleCells.filter((cellId) =>
            selection.includes(cellId)
          );
        }
        setRectanglePreview(rectangleCells);
      }
    } else if (isMouseDown && tool === "select" && selectionStart !== null) {
      setSelectionEnd(id);
      setSelection(getSelectedCells(selectionStart, id));
    }
  };

  const handleSwapColors = () => {
    const primary = primaryColor;
    setPrimaryColor(secondaryColor);
    setSecondaryColor(primary);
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
              }}
            >
              <SquareDashed className="inline-block" /> Select
            </button>
            <button
              className={`border border-border p-2 ${
                tool === "rectangle" ? "bg-border" : ""
              }`}
              onClick={() => {
                setTool("rectangle");
              }}
            >
              <MediaStop className="inline-block" /> Rectangle
            </button>

            {selection && (
              <>
                <button
                  className="border border-border p-2 bg-red-700 hover:bg-red-700/80"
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
            <button
              className="border border-border px-4"
              onClick={handleSwapColors}
            >
              <ArrowsOppositeDirectionX />
            </button>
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
          } else if (
            tool === "rectangle" &&
            rectangleStart !== null &&
            rectanglePreview !== null &&
            currentColor
          ) {
            setCells((prevCells) =>
              prevCells.map((cell) =>
                rectanglePreview.includes(cell.id)
                  ? { ...cell, color: currentColor }
                  : cell
              )
            );
            setRectangleStart(null);
            setRectanglePreview(null);
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {cells.map((cell) => (
          <button
            onMouseDown={(event) => handleCellMouseDown(cell.id, event)}
            onMouseEnter={() => handleCellMouseEnter(cell.id)}
            key={cell.id}
            className="w-8 h-8 flex items-center justify-center border"
            style={{
              backgroundColor: cell.color,
              ...getCellBorderStyles(cell.id),
            }}
            onMouseOver={(e) => {
              const hoverStyle = getHoverStyle(
                tool,
                currentColor,
                primaryColor
              );
              Object.assign(e.currentTarget.style, hoverStyle);
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = cell.color;
            }}
          ></button>
        ))}
      </div>
    </div>
  );
}
