"use client";

import { useState } from "react";
import {
  CaretMaximize,
  Eraser,
  MediaStop,
  Pen,
  SquareDashed,
} from "../components/icons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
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

const canvasSizes = [
  {
    label: "16x16",
    width: 16,
    height: 16,
  },
  {
    label: "8x8",
    width: 8,
    height: 8,
  },
  {
    label: "Flag (10x15)",
    width: 15,
    height: 10,
  },
];

export default function Home() {
  const [rows, setRows] = useState(16);
  const [cols, setCols] = useState(16);
  const [cells, setCells] = useState(
    Array.from({ length: rows * cols }).map((_, index) => ({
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
  const [moveStart, setMoveStart] = useState<number | null>(null);
  const [movePreview, setMovePreview] = useState<number[] | null>(null);
  const [format, setFormat] = useState("svg");
  const [scale, setScale] = useState(4);
  const [padding, setPadding] = useState(0);
  const [background, setBackground] = useState("transparent");
  const [grid, setGrid] = useState(true);

  const getCellCoords = (id: number) => {
    return {
      row: Math.floor(id / cols),
      col: id % cols,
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
        selectedCells.push(row * cols + col);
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

  const getMovedSelection = (
    selectedCells: number[],
    deltaRow: number,
    deltaCol: number
  ) => {
    const bounds = getSelectionBounds(selectedCells);
    if (!bounds) return selectedCells;

    let clampedDeltaRow = deltaRow;
    let clampedDeltaCol = deltaCol;

    if (bounds.minRow + deltaRow < 0) {
      clampedDeltaRow = -bounds.minRow;
    } else if (bounds.maxRow + deltaRow >= rows) {
      clampedDeltaRow = rows - 1 - bounds.maxRow;
    }

    if (bounds.minCol + deltaCol < 0) {
      clampedDeltaCol = -bounds.minCol;
    } else if (bounds.maxCol + deltaCol >= cols) {
      clampedDeltaCol = cols - 1 - bounds.maxCol;
    }

    return selectedCells.map((id) => {
      const coords = getCellCoords(id);
      const newRow = coords.row + clampedDeltaRow;
      const newCol = coords.col + clampedDeltaCol;
      return newRow * cols + newCol;
    });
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
    if (movePreview && movePreview.includes(cellId)) {
      const bounds = getSelectionBounds(movePreview);
      if (!bounds) return {};

      const { minRow, maxRow, minCol, maxCol } = bounds;
      const coords = getCellCoords(cellId);

      const isTop = coords.row === minRow;
      const isBottom = coords.row === maxRow;
      const isLeft = coords.col === minCol;
      const isRight = coords.col === maxCol;

      const blueColor = "rgb(59, 130, 246)";
      const baseBorderColor = "var(--border)";

      return {
        borderTop: isTop
          ? `2px solid ${blueColor}`
          : (grid && `1px solid ${baseBorderColor}`) || ``,
        borderBottom: isBottom
          ? `2px solid ${blueColor}`
          : (grid && `1px solid ${baseBorderColor}`) || ``,
        borderLeft: isLeft
          ? `2px solid ${blueColor}`
          : (grid && `1px solid ${baseBorderColor}`) || ``,
        borderRight: isRight
          ? `2px solid ${blueColor}`
          : (grid && `1px solid ${baseBorderColor}`) || ``,
      };
    }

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
          : (grid && `1px solid ${baseBorderColor}`) || ``,
        borderBottom: isBottom
          ? `2px solid ${borderColor}`
          : (grid && `1px solid ${baseBorderColor}`) || ``,
        borderLeft: isLeft
          ? `2px solid ${borderColor}`
          : (grid && `1px solid ${baseBorderColor}`) || ``,
        borderRight: isRight
          ? `2px solid ${borderColor}`
          : (grid && `1px solid ${baseBorderColor}`) || ``,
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
        : (grid && `1px solid ${baseBorderColor}`) || ``,
      borderBottom: isBottom
        ? `2px solid ${greenColor}`
        : (grid && `1px solid ${baseBorderColor}`) || ``,
      borderLeft: isLeft
        ? `2px solid ${greenColor}`
        : (grid && `1px solid ${baseBorderColor}`) || ``,
      borderRight: isRight
        ? `2px solid ${greenColor}`
        : (grid && `1px solid ${baseBorderColor}`) || ``,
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
    } else if (tool === "move" && selection) {
      if (selection.includes(id)) {
        setMoveStart(id);
        setMovePreview(selection);
        setCurrentButton(event.button);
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
      } else if (tool === "move" && moveStart !== null && selection) {
        const startCoords = getCellCoords(moveStart);
        const currentCoords = getCellCoords(id);
        const deltaRow = currentCoords.row - startCoords.row;
        const deltaCol = currentCoords.col - startCoords.col;

        const movedSelection = getMovedSelection(selection, deltaRow, deltaCol);
        setMovePreview(movedSelection);
      }
    } else if (isMouseDown && tool === "select" && selectionStart !== null) {
      setSelectionEnd(id);
      setSelection(getSelectedCells(selectionStart, id));
    }
  };

  const handleCanvasSizeChange = (sizeLabel: string) => {
    const size = canvasSizes.find((s) => s.label === sizeLabel);
    if (size) {
      setRows(size.height);
      setCols(size.width);
      setCells(
        Array.from({ length: size.width * size.height }).map((_, index) => ({
          id: index,
          color: "transparent",
        }))
      );
      setSelection(null);
      setSelectionStart(null);
      setSelectionEnd(null);
      setRectangleStart(null);
      setRectanglePreview(null);
      setMoveStart(null);
      setMovePreview(null);
    }
  };

  const handleExport = () => {
    const paddedWidth = cols * scale + padding * scale * 2;
    const paddedHeight = rows * scale + padding * scale * 2;
    const paddingOffset = padding * scale;

    if (format === "svg") {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${paddedWidth}" height="${paddedHeight}"><g transform="scale(${scale})"><rect x="0" y="0" width="${
        paddedWidth / scale
      }" height="${
        paddedHeight / scale
      }" fill="transparent" /><rect x="0" y="0" width="${
        paddedWidth / scale
      }" height="${paddedHeight / scale}" fill="${background}" />${cells
        .map((cell) => {
          const { row, col } = getCellCoords(cell.id);
          return `<rect x="${col + padding}" y="${
            row + padding
          }" width="1" height="1" fill="${cell.color}" />`;
        })
        .join("")}</g></svg>`;
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "exported_image.svg";
      a.click();
      URL.revokeObjectURL(url);
    }
    if (format === "png" || format === "jpg") {
      const canvas = document.createElement("canvas");
      canvas.width = paddedWidth;
      canvas.height = paddedHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        if (background === "white") {
          ctx.fillStyle = "white";
          ctx.fillRect(0, 0, paddedWidth, paddedHeight);
        } else if (background === "black") {
          ctx.fillStyle = "black";
          ctx.fillRect(0, 0, paddedWidth, paddedHeight);
        }
        cells.forEach((cell) => {
          const { row, col } = getCellCoords(cell.id);
          ctx.fillStyle = cell.color;
          ctx.fillRect(
            col * scale + paddingOffset,
            row * scale + paddingOffset,
            scale,
            scale
          );
        });
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download =
                format === "png" ? "exported_image.png" : "exported_image.jpg";
              a.click();
              URL.revokeObjectURL(url);
            }
          },
          format === "png" ? "image/png" : "image/jpeg",
          1
        );
      }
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
                tool === "rectangle" ? "bg-border" : ""
              }`}
              onClick={() => {
                setTool("rectangle");
              }}
            >
              <MediaStop className="inline-block" /> Rectangle
            </button>
            <button
              className={`border border-border p-2 ${
                tool === "move" ? "bg-border" : ""
              }`}
              onClick={() => {
                setTool("move");
                if (!selection) {
                  setTool("select");
                }
              }}
            >
              <CaretMaximize className="inline-block" /> Move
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

            {selection && (
              <>
                <button
                  className="border border-border p-2 bg-secondary hover:bg-secondary/80"
                  onClick={() => {
                    setSelection(null);
                    setSelectionStart(null);
                    setSelectionEnd(null);
                    setMoveStart(null);
                    setMovePreview(null);
                    if (tool === "move") {
                      setTool("select");
                    }
                  }}
                >
                  Clear
                </button>
                <button
                  className="border border-border p-2 bg-red-700 hover:bg-red-700/80"
                  onClick={() => {
                    setCells((prevCells) =>
                      prevCells.map((cell) =>
                        selection.includes(cell.id)
                          ? { ...cell, color: "transparent" }
                          : cell
                      )
                    );
                    setSelection(null);
                    setSelectionStart(null);
                    setSelectionEnd(null);
                    setMoveStart(null);
                    setMovePreview(null);
                  }}
                >
                  Erase
                </button>
              </>
            )}
          </div>
          <div
            className="grid gap-0 checkered border-2 border-border"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              width: "fit-content",
            }}
            onMouseLeave={() => {
              setIsMouseDown(false);
              setCurrentButton(null);
              setRectangleStart(null);
              setRectanglePreview(null);
              setMoveStart(null);
              setMovePreview(null);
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
              } else if (
                tool === "move" &&
                movePreview !== null &&
                selection &&
                moveStart !== null
              ) {
                const firstCellOldCoords = getCellCoords(selection[0]);
                const firstCellNewCoords = getCellCoords(movePreview[0]);
                const deltaRow =
                  firstCellNewCoords.row - firstCellOldCoords.row;
                const deltaCol =
                  firstCellNewCoords.col - firstCellOldCoords.col;

                if (deltaRow !== 0 || deltaCol !== 0) {
                  const colorMap = new Map<number, string>();
                  selection.forEach((cellId) => {
                    colorMap.set(cellId, cells[cellId].color);
                  });

                  setCells((prevCells) => {
                    const newCells = [...prevCells];

                    selection.forEach((cellId) => {
                      if (!movePreview.includes(cellId)) {
                        newCells[cellId] = {
                          ...newCells[cellId],
                          color: "transparent",
                        };
                      }
                    });

                    selection.forEach((oldCellId) => {
                      const oldCoords = getCellCoords(oldCellId);
                      const newRow = oldCoords.row + deltaRow;
                      const newCol = oldCoords.col + deltaCol;

                      if (
                        newRow >= 0 &&
                        newRow < rows &&
                        newCol >= 0 &&
                        newCol < cols
                      ) {
                        const newCellId = newRow * cols + newCol;
                        const color = colorMap.get(oldCellId) || "transparent";
                        newCells[newCellId] = { ...newCells[newCellId], color };
                      }
                    });

                    return newCells;
                  });

                  const newSelectionStart = selection[0];
                  const newSelectionEnd = selection[selection.length - 1];
                  const newSelectionStartCoords =
                    getCellCoords(newSelectionStart);
                  const newSelectionEndCoords = getCellCoords(newSelectionEnd);

                  const updatedStartId =
                    (newSelectionStartCoords.row + deltaRow) * cols +
                    (newSelectionStartCoords.col + deltaCol);
                  const updatedEndId =
                    (newSelectionEndCoords.row + deltaRow) * cols +
                    (newSelectionEndCoords.col + deltaCol);

                  setSelection(movePreview);
                  setSelectionStart(updatedStartId);
                  setSelectionEnd(updatedEndId);
                }

                setMoveStart(null);
                setMovePreview(null);
              }
            }}
            onContextMenu={(e) => e.preventDefault()}
          >
            {cells.map((cell) => (
              <button
                onMouseDown={(event) => handleCellMouseDown(cell.id, event)}
                onMouseEnter={() => handleCellMouseEnter(cell.id)}
                key={cell.id}
                className={`w-8 h-8 flex items-center justify-center ${
                  grid ? "border" : ""
                }`}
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
                onContextMenu={(e) => e.preventDefault()}
              />
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-2">Colors:</h2>
          <div className="border border-border p-4 flex flex-row align-middle gap-2 mb-6">
            <div
              className="grid grid-cols-8 gap-2"
              onContextMenu={(e) => {
                e.preventDefault();
              }}
            >
              {colorPallette.map((color) => (
                <button
                  key={color}
                  className={`w-8 h-8 border border-border ${
                    color === primaryColor
                      ? "ring-2 ring-primary"
                      : color === secondaryColor
                      ? "ring-2 ring-ring"
                      : ""
                  }`}
                  style={{ backgroundColor: color }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setSecondaryColor(color);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentColor(color);
                    setPrimaryColor(color);
                  }}
                />
              ))}
            </div>
          </div>
          <h2 className="text-lg font-semibold mb-2">Canvas:</h2>
          <div className="border border-border p-4 flex flex-col align-middle gap-2 mb-6">
            <div className="flex flex-row gap-2 items-start">
              <div>
                <h4 className="text-xs text-muted-foreground mb-1">Size:</h4>
                <Select
                  onValueChange={handleCanvasSizeChange}
                  defaultValue="16x16"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a canvas" />
                  </SelectTrigger>
                  <SelectContent>
                    {canvasSizes.map((size) => (
                      <SelectItem key={size.label} value={size.label}>
                        {size.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <h4 className="text-xs text-muted-foreground mb-1">Grid:</h4>
                <Switch checked={grid} onCheckedChange={setGrid} />
              </div>
            </div>
            <h3 className="mt-6">Save as</h3>
            <div className="flex flex-row gap-2 items-end">
              <div>
                <h4 className="text-xs text-muted-foreground mb-1">Format:</h4>
                <Select
                  onValueChange={(e) => {
                    setFormat(e);
                    if (e === "jpg" && background === "transparent") {
                      setBackground("white");
                    }
                  }}
                  value={format}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="png">PNG</SelectItem>
                    <SelectItem value="svg">SVG</SelectItem>
                    <SelectItem value="jpg">JPG</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <h4 className="text-xs text-muted-foreground mb-1">Scale:</h4>
                <Select
                  onValueChange={(e) => setScale(Number(e))}
                  value={scale.toString()}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select scale" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1x</SelectItem>
                    <SelectItem value="2">2x</SelectItem>
                    <SelectItem value="4">4x</SelectItem>
                    <SelectItem value="8">8x</SelectItem>
                    <SelectItem value="16">16x</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <h4 className="text-xs text-muted-foreground mb-1">Padding:</h4>
                <Select
                  onValueChange={(e) => setPadding(Number(e))}
                  value={padding.toString()}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select padding" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">None</SelectItem>
                    <SelectItem value="1">1 (scaled) pixel</SelectItem>
                    <SelectItem value="2">2 (scaled) pixels</SelectItem>
                    <SelectItem value="4">4 (scaled) pixels</SelectItem>
                    <SelectItem value="8">8 (scaled) pixels</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <h4 className="text-xs text-muted-foreground mb-1">
                  Background:
                </h4>
                <Select
                  onValueChange={(e) => setBackground(e)}
                  value={background}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select background" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem disabled={format === "jpg"} value="transparent">
                      Transparent
                    </SelectItem>
                    <SelectItem value="white">White</SelectItem>
                    <SelectItem value="black">Black</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleExport}
                disabled={!currentColor || !primaryColor}
              >
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
