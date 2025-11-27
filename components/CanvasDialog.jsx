"use client";

import { useState } from "react";
import { useCollageStore } from "@/lib/store";
import { ASPECT_RATIOS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FileImage } from "lucide-react";
import { cn } from "@/lib/utils";

function AspectRatioPreview({ ratio, isSelected, onClick, name }) {
  const maxWidth = 100;
  const maxHeight = 70;

  let width, height;

  if (ratio >= 1) {
    width = maxWidth;
    height = maxWidth / ratio;
    if (height > maxHeight) {
      height = maxHeight;
      width = maxHeight * ratio;
    }
  } else {
    height = maxHeight;
    width = maxHeight * ratio;
    if (width > maxWidth) {
      width = maxWidth;
      height = maxWidth / ratio;
    }
  }

  const containerWidth = maxWidth;
  const containerHeight = maxHeight;
  const x = (containerWidth - width) / 2;
  const y = (containerHeight - height) / 2;

  const fillColor = isSelected ? "#c7d2fe" : "#f4f4f5";
  const strokeColor = isSelected ? "#6366f1" : "#a1a1aa";
  const textColor = isSelected ? "#6366f1" : "#71717a";

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors hover:bg-accent",
        isSelected ? "border-primary bg-primary/10" : "border-muted"
      )}
    >
      <svg
        width={containerWidth}
        height={containerHeight}
        className="overflow-visible"
      >
        <rect
          x="0"
          y="0"
          width={containerWidth}
          height={containerHeight}
          fill="none"
          stroke="#e4e4e7"
          strokeWidth="1"
          strokeDasharray="2,2"
          rx="4"
        />

        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="2"
          rx="2"
        />

        <text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={textColor}
          fontSize="10"
          fontWeight="500"
        >
          {name.split(" ")[0]}
        </text>
      </svg>
      <span
        className={cn(
          "text-xs font-medium",
          isSelected ? "text-primary" : "text-muted-foreground"
        )}
      >
        {name}
      </span>
    </button>
  );
}

/**
 * Common preset canvas sizes
 */
const PRESET_SIZES = [
  { name: "HD (1280×720)", width: 1280, height: 720 },
  { name: "Full HD (1920×1080)", width: 1920, height: 1080 },
  { name: "4K (3840×2160)", width: 3840, height: 2160 },
  { name: "Instagram Post (1080×1080)", width: 1080, height: 1080 },
  { name: "Instagram Story (1080×1920)", width: 1080, height: 1920 },
  { name: "Facebook Cover (820×312)", width: 820, height: 312 },
  { name: "Twitter Header (1500×500)", width: 1500, height: 500 },
  { name: "YouTube Thumbnail (1280×720)", width: 1280, height: 720 },
];

/**
 * Canvas settings dialog with visual aspect ratio previews
 */
export default function CanvasDialog() {
  const [open, setOpen] = useState(false);

  const { project, setCanvasSize, setBackground, setGutter } =
    useCollageStore();

  const [customWidth, setCustomWidth] = useState(project.canvasWidth);
  const [customHeight, setCustomHeight] = useState(project.canvasHeight);

  const currentRatio = project.canvasWidth / project.canvasHeight;

  const handleAspectRatioChange = (ratio) => {
    if (ratio >= 1) {
      setCanvasSize(
        project.canvasWidth,
        Math.round(project.canvasWidth / ratio)
      );
    } else {
      setCanvasSize(
        Math.round(project.canvasHeight * ratio),
        project.canvasHeight
      );
    }
  };

  const handlePresetSize = (width, height) => {
    setCanvasSize(width, height);
    setCustomWidth(width);
    setCustomHeight(height);
  };

  const handleCustomSize = () => {
    if (customWidth > 0 && customHeight > 0) {
      setCanvasSize(customWidth, customHeight);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <FileImage className="w-4 h-4 mr-1" />
          Canvas
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Canvas Settings</DialogTitle>
          <DialogDescription>
            Configure your canvas size, aspect ratio, and appearance.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="ratio" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="ratio">Aspect Ratio</TabsTrigger>
            <TabsTrigger value="presets">Presets</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>

          <TabsContent value="ratio" className="space-y-4">
            <div className="grid grid-cols-4 gap-3 py-4">
              {ASPECT_RATIOS.filter((ar) => ar.ratio !== null).map((ar) => (
                <AspectRatioPreview
                  key={ar.id}
                  ratio={ar.ratio}
                  name={ar.name}
                  isSelected={Math.abs(currentRatio - ar.ratio) < 0.01}
                  onClick={() => handleAspectRatioChange(ar.ratio)}
                />
              ))}
            </div>

            <div className="text-center text-sm text-muted-foreground">
              Current: {project.canvasWidth} × {project.canvasHeight}px
            </div>
          </TabsContent>

          <TabsContent value="presets" className="space-y-4">
            <div className="grid grid-cols-2 gap-2 py-4">
              {PRESET_SIZES.map((preset) => (
                <Button
                  key={preset.name}
                  variant={
                    project.canvasWidth === preset.width &&
                    project.canvasHeight === preset.height
                      ? "default"
                      : "outline"
                  }
                  className="justify-start h-auto py-3"
                  onClick={() => handlePresetSize(preset.width, preset.height)}
                >
                  <div className="flex flex-col items-start">
                    <span className="font-medium">
                      {preset.name.split(" (")[0]}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {preset.width} × {preset.height}px
                    </span>
                  </div>
                </Button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="custom" className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Width (px)</Label>
                <Input
                  type="number"
                  value={customWidth}
                  onChange={(e) =>
                    setCustomWidth(parseInt(e.target.value) || 0)
                  }
                  min={100}
                  max={8192}
                />
              </div>
              <div className="space-y-2">
                <Label>Height (px)</Label>
                <Input
                  type="number"
                  value={customHeight}
                  onChange={(e) =>
                    setCustomHeight(parseInt(e.target.value) || 0)
                  }
                  min={100}
                  max={8192}
                />
              </div>
            </div>

            <Button onClick={handleCustomSize} className="w-full">
              Apply Custom Size
            </Button>

            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCustomWidth(Math.round(customWidth / 2));
                  setCustomHeight(Math.round(customHeight / 2));
                }}
              >
                ÷2
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setCustomWidth(Math.round(customWidth * 2));
                  setCustomHeight(Math.round(customHeight * 2));
                }}
              >
                ×2
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const temp = customWidth;
                  setCustomWidth(customHeight);
                  setCustomHeight(temp);
                }}
              >
                Rotate
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        <div className="border-t pt-4 space-y-4">
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              Cell Gap (Gutter)
            </Label>
            <div className="flex items-center gap-3">
              <Slider
                value={[project.gutter]}
                onValueChange={([value]) => setGutter(value)}
                min={0}
                max={50}
                step={1}
                className="flex-1"
              />
              <span className="text-sm w-12 text-right">
                {project.gutter}px
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">
              Background Color
            </Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={project.background?.color || "#ffffff"}
                onChange={(e) =>
                  setBackground({ type: "solid", color: e.target.value })
                }
                className="w-10 h-10 rounded cursor-pointer border"
              />
              <Input
                value={project.background?.color || "#ffffff"}
                onChange={(e) =>
                  setBackground({ type: "solid", color: e.target.value })
                }
                className="flex-1"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => setOpen(false)}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
