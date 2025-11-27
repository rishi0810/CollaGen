"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { useCollageStore } from "@/lib/store";
import {
  getCSSFilters,
  getOverlayEffects,
} from "@/lib/imagePipeline/processor";
import { cn } from "@/lib/utils";

export default function CollageCanvas() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedCellId, setDraggedCellId] = useState(null);
  const [resizing, setResizing] = useState(null);
  const [dragStart, setDragStart] = useState({
    mouseX: 0,
    mouseY: 0,
    cellX: 0,
    cellY: 0,
  });
  const [imagePanMode, setImagePanMode] = useState(null);

  const {
    project,
    selectedCellId,
    selectCell,
    deselectCell,
    updateCell,
    assignImageToCell,
    zoom,
    panX,
    panY,
    previewMode,
  } = useCollageStore();

  const {
    canvasWidth,
    canvasHeight,
    cells,
    assets,
    background,
    gutter,
    globalFilters,
  } = project;

  const [displayScale, setDisplayScale] = useState(1);

  const assetUrls = useMemo(() => {
    const urls = {};
    assets.forEach((asset) => {
      if (asset.blobRef) {
        urls[asset.id] = URL.createObjectURL(asset.blobRef);
      }
    });
    return urls;
  }, [assets]);

  useEffect(() => {
    return () => {
      Object.values(assetUrls).forEach((url) => {
        if (url && url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [assetUrls]);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth - 48;
        const containerHeight = containerRef.current.clientHeight - 48;
        const scaleX = containerWidth / canvasWidth;
        const scaleY = containerHeight / canvasHeight;
        setDisplayScale(Math.min(scaleX, scaleY, 1));
      }
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [canvasWidth, canvasHeight]);

  const handleContainerClick = (e) => {
    if (e.target === containerRef.current || e.target === canvasRef.current) {
      deselectCell();
    }
  };

  const handleCellClick = (e, cellId) => {
    e.stopPropagation();
    selectCell(cellId);
  };

  const handleCellDragStart = (e, cellId) => {
    e.stopPropagation();
    const cell = cells.find((c) => c.id === cellId);
    if (!cell) return;

    setIsDragging(true);
    setDraggedCellId(cellId);

    setDragStart({
      mouseX: e.clientX,
      mouseY: e.clientY,
      cellX: cell.x,
      cellY: cell.y,
    });
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (imagePanMode) {
        const scale = displayScale * zoom;
        const deltaX = (e.clientX - imagePanMode.startX) / scale;
        const deltaY = (e.clientY - imagePanMode.startY) / scale;

        updateCell(imagePanMode.cellId, {
          transform: {
            ...cells.find((c) => c.id === imagePanMode.cellId)?.transform,
            offsetX: imagePanMode.originalOffsetX + deltaX,
            offsetY: imagePanMode.originalOffsetY + deltaY,
          },
        });
        return;
      }

      if (!isDragging || !draggedCellId) return;

      const scale = displayScale * zoom;

      const deltaX = (e.clientX - dragStart.mouseX) / scale;
      const deltaY = (e.clientY - dragStart.mouseY) / scale;

      const newX = dragStart.cellX + deltaX;
      const newY = dragStart.cellY + deltaY;

      const clampedX = Math.max(0, Math.min(canvasWidth - 50, newX));
      const clampedY = Math.max(0, Math.min(canvasHeight - 50, newY));

      updateCell(draggedCellId, { x: clampedX, y: clampedY });
    },
    [
      isDragging,
      draggedCellId,
      dragStart,
      displayScale,
      zoom,
      canvasWidth,
      canvasHeight,
      updateCell,
      imagePanMode,
      cells,
    ]
  );

  const handleResize = useCallback(
    (e) => {
      if (!resizing) return;

      const { cellId, handle } = resizing;
      const cell = cells.find((c) => c.id === cellId);
      if (!cell) return;

      const containerRect = containerRef.current?.getBoundingClientRect();
      if (!containerRect) return;

      const scale = displayScale * zoom;
      const mouseX = (e.clientX - containerRect.left) / scale;
      const mouseY = (e.clientY - containerRect.top) / scale;

      let updates = {};

      if (handle.includes("e")) {
        updates.width = Math.max(50, mouseX - cell.x);
      }
      if (handle.includes("s")) {
        updates.height = Math.max(50, mouseY - cell.y);
      }
      if (handle.includes("w")) {
        const newWidth = cell.x + cell.width - mouseX;
        if (newWidth >= 50) {
          updates.x = mouseX;
          updates.width = newWidth;
        }
      }
      if (handle.includes("n")) {
        const newHeight = cell.y + cell.height - mouseY;
        if (newHeight >= 50) {
          updates.y = mouseY;
          updates.height = newHeight;
        }
      }

      updateCell(cellId, updates);
    },
    [resizing, cells, displayScale, zoom, updateCell]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDraggedCellId(null);
    setResizing(null);
    setImagePanMode(null);
  }, []);

  useEffect(() => {
    if (isDragging || resizing || imagePanMode) {
      const moveHandler = imagePanMode
        ? handleMouseMove
        : isDragging
        ? handleMouseMove
        : handleResize;
      window.addEventListener("mousemove", moveHandler);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", moveHandler);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [
    isDragging,
    resizing,
    imagePanMode,
    handleMouseMove,
    handleResize,
    handleMouseUp,
  ]);

  const handleDrop = (e) => {
    e.preventDefault();
    const assetId = e.dataTransfer.getData("assetId");

    if (assetId && selectedCellId) {
      assignImageToCell(selectedCellId, assetId);
    } else if (assetId) {
      const containerRect = containerRef.current?.getBoundingClientRect();
      if (!containerRect) return;

      const scale = displayScale * zoom;
      const dropX = (e.clientX - containerRect.left) / scale;
      const dropY = (e.clientY - containerRect.top) / scale;

      const targetCell = cells.find((cell) => {
        return (
          dropX >= cell.x &&
          dropX <= cell.x + cell.width &&
          dropY >= cell.y &&
          dropY <= cell.y + cell.height
        );
      });

      if (targetCell) {
        assignImageToCell(targetCell.id, assetId);
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const getAssetUrl = (assetId) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return null;
    return (
      asset.thumbnailUrl ||
      (asset.blobRef ? URL.createObjectURL(asset.blobRef) : null)
    );
  };

  const getBackgroundStyle = () => {
    if (!background) return { backgroundColor: "#ffffff" };

    if (background.type === "solid") {
      return { backgroundColor: background.color || "#ffffff" };
    }

    if (background.type === "gradient" && background.gradient) {
      const { type, colors, angle = 0 } = background.gradient;
      if (type === "radial") {
        return { background: `radial-gradient(circle, ${colors.join(", ")})` };
      }
      return {
        background: `linear-gradient(${angle}deg, ${colors.join(", ")})`,
      };
    }

    return { backgroundColor: "#ffffff" };
  };

  const sortedCells = [...cells].sort((a, b) => a.layerIndex - b.layerIndex);

  const globalFilterStyle = getCSSFilters(globalFilters);
  const globalOverlayEffects = getOverlayEffects(globalFilters);

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-muted/30 overflow-hidden p-6"
      onClick={handleContainerClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <div
        ref={canvasRef}
        className="relative shadow-2xl overflow-hidden"
        style={{
          width: canvasWidth * displayScale * zoom,
          height: canvasHeight * displayScale * zoom,
          transform: `translate(${panX}px, ${panY}px)`,
          ...getBackgroundStyle(),
          filter: globalFilterStyle !== "none" ? globalFilterStyle : undefined,
        }}
      >
        {sortedCells.map((cell) => {
          const imageUrl = cell.imageAssetId
            ? assetUrls[cell.imageAssetId]
            : null;
          const isSelected = selectedCellId === cell.id;
          const cellFilters = getCSSFilters(cell.filters || []);
          const cellOverlayEffects = getOverlayEffects(cell.filters || []);
          const isInPanMode = imagePanMode?.cellId === cell.id;

          const handleDoubleClick = (e) => {
            e.stopPropagation();
            if (!imageUrl) return;

            const currentTransform = cell.transform || {};
            setImagePanMode({
              cellId: cell.id,
              startX: e.clientX,
              startY: e.clientY,
              originalOffsetX: currentTransform.offsetX || 0,
              originalOffsetY: currentTransform.offsetY || 0,
            });
          };

          return (
            <div
              key={cell.id}
              className={cn(
                "absolute transition-shadow",
                isInPanMode ? "cursor-grab" : "cursor-move",
                isSelected &&
                  !previewMode &&
                  "ring-2 ring-primary ring-offset-2",
                !previewMode && "hover:ring-1 hover:ring-primary/50"
              )}
              style={{
                left: cell.x * displayScale * zoom,
                top: cell.y * displayScale * zoom,
                width: cell.width * displayScale * zoom,
                height: cell.height * displayScale * zoom,
                transform: cell.rotation
                  ? `rotate(${cell.rotation}deg)`
                  : undefined,
                zIndex: cell.layerIndex,
                borderRadius: cell.mask?.borderRadius || 0,
                overflow: "hidden",
              }}
              onClick={(e) => handleCellClick(e, cell.id)}
              onMouseDown={(e) => {
                if (isInPanMode) {
                  e.stopPropagation();

                  setImagePanMode({
                    cellId: cell.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    originalOffsetX: cell.transform?.offsetX || 0,
                    originalOffsetY: cell.transform?.offsetY || 0,
                  });
                } else {
                  handleCellDragStart(e, cell.id);
                }
              }}
              onDoubleClick={handleDoubleClick}
            >
              {cell.type === "text" ? (
                <div
                  className="w-full h-full flex p-2 overflow-hidden"
                  style={{
                    backgroundColor:
                      cell.text?.backgroundColor || "transparent",
                    alignItems:
                      cell.text?.textAlign === "center"
                        ? "center"
                        : cell.text?.textAlign === "right"
                        ? "flex-end"
                        : "flex-start",
                    justifyContent: "center",
                  }}
                >
                  <div
                    className="w-full whitespace-pre-wrap wrap-break-word"
                    style={{
                      fontFamily: cell.text?.fontFamily || "Inter, sans-serif",
                      fontSize: (cell.text?.fontSize || 24) * zoom,
                      fontWeight: cell.text?.fontWeight || "normal",
                      fontStyle: cell.text?.fontStyle || "normal",
                      textAlign: cell.text?.textAlign || "center",
                      color: cell.text?.textColor || "#000000",
                      lineHeight: 1.4,
                    }}
                  >
                    {cell.text?.content || "Double-click to edit"}
                  </div>
                </div>
              ) : imageUrl ? (
                <div
                  className="w-full h-full bg-cover bg-center relative"
                  style={{
                    backgroundImage: `url(${imageUrl})`,
                    filter: cellFilters !== "none" ? cellFilters : undefined,
                    transform: cell.transform
                      ? `scale(${cell.transform.scale || 1}) translate(${
                          cell.transform.offsetX || 0
                        }px, ${cell.transform.offsetY || 0}px)`
                      : undefined,
                  }}
                >
                  {cellOverlayEffects.vignette &&
                    cellOverlayEffects.vignette.intensity > 0 && (
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: `radial-gradient(ellipse at center, transparent ${
                            (1 - cellOverlayEffects.vignette.intensity) * 100
                          }%, rgba(0,0,0,${
                            cellOverlayEffects.vignette.intensity
                          }) 100%)`,
                        }}
                      />
                    )}

                  {cellOverlayEffects.grain &&
                    cellOverlayEffects.grain.intensity > 0 && (
                      <div
                        className="absolute inset-0 pointer-events-none mix-blend-overlay"
                        style={{
                          opacity: cellOverlayEffects.grain.intensity,
                          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                        }}
                      />
                    )}
                </div>
              ) : (
                <div className="w-full h-full bg-muted/50 flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                  <span className="text-muted-foreground text-sm">
                    {isSelected
                      ? "Double-click to pan image"
                      : "Drop image here"}
                  </span>
                </div>
              )}

              {isInPanMode && (
                <div className="absolute inset-0 border-2 border-dashed border-primary bg-primary/10 pointer-events-none flex items-center justify-center">
                  <span className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs">
                    Drag to pan • Click outside to exit
                  </span>
                </div>
              )}

              {isSelected && !previewMode && (
                <>
                  <div
                    className="absolute -top-1 -left-1 w-3 h-3 bg-primary rounded-full cursor-nw-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "nw" });
                    }}
                  />
                  <div
                    className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full cursor-ne-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "ne" });
                    }}
                  />
                  <div
                    className="absolute -bottom-1 -left-1 w-3 h-3 bg-primary rounded-full cursor-sw-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "sw" });
                    }}
                  />
                  <div
                    className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary rounded-full cursor-se-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "se" });
                    }}
                  />

                  <div
                    className="absolute top-1/2 -left-1 w-2 h-6 -translate-y-1/2 bg-primary rounded-full cursor-w-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "w" });
                    }}
                  />
                  <div
                    className="absolute top-1/2 -right-1 w-2 h-6 -translate-y-1/2 bg-primary rounded-full cursor-e-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "e" });
                    }}
                  />
                  <div
                    className="absolute -top-1 left-1/2 w-6 h-2 -translate-x-1/2 bg-primary rounded-full cursor-n-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "n" });
                    }}
                  />
                  <div
                    className="absolute -bottom-1 left-1/2 w-6 h-2 -translate-x-1/2 bg-primary rounded-full cursor-s-resize"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizing({ cellId: cell.id, handle: "s" });
                    }}
                  />
                </>
              )}
            </div>
          );
        })}

        {cells.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-lg font-medium">No cells yet</p>
              <p className="text-sm">
                Choose a template from the toolbar to get started
              </p>
            </div>
          </div>
        )}

        {globalOverlayEffects.vignette &&
          globalOverlayEffects.vignette.intensity > 0 && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at center, transparent ${
                  (1 - globalOverlayEffects.vignette.intensity) * 100
                }%, rgba(0,0,0,${
                  globalOverlayEffects.vignette.intensity
                }) 100%)`,
                zIndex: 9998,
              }}
            />
          )}

        {globalOverlayEffects.grain &&
          globalOverlayEffects.grain.intensity > 0 && (
            <div
              className="absolute inset-0 pointer-events-none mix-blend-overlay"
              style={{
                opacity: globalOverlayEffects.grain.intensity,
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                zIndex: 9999,
              }}
            />
          )}
      </div>
    </div>
  );
}
