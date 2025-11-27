"use client";

import { useCollageStore } from "@/lib/store";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RotateCw,
  Move,
  Maximize2,
  Square,
  Circle,
  Trash2,
  ChevronUp,
  ChevronDown,
  Layers,
  ArrowUpToLine,
  ArrowDownToLine,
  Type,
} from "lucide-react";

export default function CellInspector() {
  const {
    selectedCellId,
    project,
    updateCell,
    removeCell,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
  } = useCollageStore();

  const { cells, assets } = project;

  const cell = selectedCellId
    ? cells.find((c) => c.id === selectedCellId)
    : null;
  const asset = cell?.imageAssetId
    ? assets.find((a) => a.id === cell.imageAssetId)
    : null;

  if (!cell) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <p className="text-sm">Select a cell to edit its properties</p>
      </div>
    );
  }

  const handleUpdate = (updates) => {
    updateCell(selectedCellId, updates);
  };

  const handleTransformUpdate = (key, value) => {
    handleUpdate({
      transform: {
        ...cell.transform,
        [key]: value,
      },
    });
  };

  const handleMaskUpdate = (key, value) => {
    handleUpdate({
      mask: {
        ...cell.mask,
        [key]: value,
      },
    });
  };

  const totalCells = cells.length;
  const sortedByLayer = [...cells].sort((a, b) => a.layerIndex - b.layerIndex);
  const layerPosition = sortedByLayer.findIndex((c) => c.id === cell.id) + 1;
  const isText = cell.type === "text";

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          {isText ? <Type className="h-4 w-4" /> : null}
          {isText ? "Text Properties" : "Cell Properties"}
        </h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive"
          onClick={() => removeCell(selectedCellId)}
          title="Delete cell"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>

      <div className="bg-muted/50 rounded-lg p-3 space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-medium flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Layer
          </Label>
          <span className="text-sm font-semibold bg-primary text-primary-foreground px-2 py-0.5 rounded">
            {layerPosition} / {totalCells}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-full"
            onClick={() => bringToFront(selectedCellId)}
            title="Bring to front"
          >
            <ArrowUpToLine className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-full"
            onClick={() => bringForward(selectedCellId)}
            title="Bring forward"
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-full"
            onClick={() => sendBackward(selectedCellId)}
            title="Send backward"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-full"
            onClick={() => sendToBack(selectedCellId)}
            title="Send to back"
          >
            <ArrowDownToLine className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Separator />

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground flex items-center gap-1">
          <Move className="h-3 w-3" />
          Position
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">X</Label>
            <Input
              type="number"
              value={Math.round(cell.x)}
              onChange={(e) =>
                handleUpdate({ x: parseFloat(e.target.value) || 0 })
              }
              className="h-8"
            />
          </div>
          <div>
            <Label className="text-xs">Y</Label>
            <Input
              type="number"
              value={Math.round(cell.y)}
              onChange={(e) =>
                handleUpdate({ y: parseFloat(e.target.value) || 0 })
              }
              className="h-8"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground flex items-center gap-1">
          <Maximize2 className="h-3 w-3" />
          Size
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">Width</Label>
            <Input
              type="number"
              value={Math.round(cell.width)}
              onChange={(e) =>
                handleUpdate({ width: parseFloat(e.target.value) || 50 })
              }
              className="h-8"
            />
          </div>
          <div>
            <Label className="text-xs">Height</Label>
            <Input
              type="number"
              value={Math.round(cell.height)}
              onChange={(e) =>
                handleUpdate({ height: parseFloat(e.target.value) || 50 })
              }
              className="h-8"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <RotateCw className="h-3 w-3" />
            Rotation
          </Label>
          <span className="text-xs">{cell.rotation || 0}°</span>
        </div>
        <Slider
          value={[cell.rotation || 0]}
          onValueChange={([value]) => handleUpdate({ rotation: value })}
          min={-180}
          max={180}
          step={1}
        />
      </div>

      <Separator />

      {!isText && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Mask Shape</Label>
          <Select
            value={cell.mask?.type || "rectangle"}
            onValueChange={(value) => handleMaskUpdate("type", value)}
          >
            <SelectTrigger className="h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rectangle">
                <span className="flex items-center gap-2">
                  <Square className="h-3 w-3" />
                  Rectangle
                </span>
              </SelectItem>
              <SelectItem value="rounded">
                <span className="flex items-center gap-2">
                  <Square className="h-3 w-3 rounded" />
                  Rounded
                </span>
              </SelectItem>
              <SelectItem value="circle">
                <span className="flex items-center gap-2">
                  <Circle className="h-3 w-3" />
                  Circle
                </span>
              </SelectItem>
            </SelectContent>
          </Select>

          {cell.mask?.type === "rounded" && (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Corner Radius</Label>
                <span className="text-xs">
                  {cell.mask?.borderRadius || 0}px
                </span>
              </div>
              <Slider
                value={[cell.mask?.borderRadius || 0]}
                onValueChange={([value]) =>
                  handleMaskUpdate("borderRadius", value)
                }
                min={0}
                max={100}
                step={1}
              />
            </div>
          )}

          <Separator />
        </div>
      )}

      {cell.imageAssetId && (
        <div className="space-y-3">
          <Label className="text-xs text-muted-foreground">
            Image Transform
          </Label>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Scale</Label>
              <span className="text-xs">
                {Math.round((cell.transform?.scale || 1) * 100)}%
              </span>
            </div>
            <Slider
              value={[(cell.transform?.scale || 1) * 100]}
              onValueChange={([value]) =>
                handleTransformUpdate("scale", value / 100)
              }
              min={50}
              max={200}
              step={1}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Offset X</Label>
              <Slider
                value={[cell.transform?.offsetX || 0]}
                onValueChange={([value]) =>
                  handleTransformUpdate("offsetX", value)
                }
                min={-100}
                max={100}
                step={1}
              />
            </div>
            <div>
              <Label className="text-xs">Offset Y</Label>
              <Slider
                value={[cell.transform?.offsetY || 0]}
                onValueChange={([value]) =>
                  handleTransformUpdate("offsetY", value)
                }
                min={-100}
                max={100}
                step={1}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Image Rotation</Label>
              <span className="text-xs">{cell.transform?.rotation || 0}°</span>
            </div>
            <Slider
              value={[cell.transform?.rotation || 0]}
              onValueChange={([value]) =>
                handleTransformUpdate("rotation", value)
              }
              min={-180}
              max={180}
              step={1}
            />
          </div>
        </div>
      )}

      {asset && (
        <div className="pt-2 text-xs text-muted-foreground">
          Image: {asset.width}×{asset.height}px
        </div>
      )}
    </div>
  );
}
