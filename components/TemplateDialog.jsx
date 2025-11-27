"use client";

import { useState } from "react";
import { useCollageStore } from "@/lib/store";
import { GRID_TEMPLATES } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Grid3X3 } from "lucide-react";
import { cn } from "@/lib/utils";

function TemplatePreview({ template, isSelected, onClick }) {
  const { rows, cols, name } = template;
  const width = 120;
  const height = 80;
  const padding = 6;
  const gap = 4;

  const cellWidth = (width - padding * 2 - gap * (cols - 1)) / cols;
  const cellHeight = (height - padding * 2 - gap * (rows - 1)) / rows;

  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = padding + col * (cellWidth + gap);
      const y = padding + row * (cellHeight + gap);
      cells.push({
        x,
        y,
        width: cellWidth,
        height: cellHeight,
        key: `${row}-${col}`,
      });
    }
  }

  const bgColor = isSelected ? "#e0e7ff" : "#f4f4f5";
  const cellColor = isSelected ? "#c7d2fe" : "#ffffff";
  const strokeColor = isSelected ? "#6366f1" : "#a1a1aa";

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors hover:bg-accent",
        isSelected ? "border-primary bg-primary/10" : "border-muted"
      )}
    >
      <svg width={width} height={height} className="rounded-md overflow-hidden">
        <rect x="0" y="0" width={width} height={height} fill={bgColor} rx="4" />

        {cells.map((cell) => (
          <rect
            key={cell.key}
            x={cell.x}
            y={cell.y}
            width={cell.width}
            height={cell.height}
            fill={cellColor}
            stroke={strokeColor}
            strokeWidth="1.5"
            rx="2"
          />
        ))}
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
 * Template selection dialog with visual previews
 */
export default function TemplateDialog() {
  const [open, setOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const { applyGridTemplate } = useCollageStore();

  const handleApply = () => {
    if (selectedTemplate) {
      applyGridTemplate(selectedTemplate);
      setOpen(false);
      setSelectedTemplate(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Grid3X3 className="w-4 h-4 mr-1" />
          Templates
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Choose a Layout Template</DialogTitle>
          <DialogDescription>
            Select a grid layout for your collage. This will replace any
            existing cells.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-4 gap-3 py-4">
          {GRID_TEMPLATES.map((template) => (
            <TemplatePreview
              key={template.id}
              template={template}
              isSelected={selectedTemplate?.id === template.id}
              onClick={() => setSelectedTemplate(template)}
            />
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleApply} disabled={!selectedTemplate}>
            Apply Template
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
