"use client";

import { useCollageStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sun,
  Contrast,
  Droplet,
  Palette,
  Sparkles,
  Circle,
  Grip,
  TrendingUp,
  Wand2,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Settings,
  Paintbrush,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import CellInspector from "./CellInspector";

const FILTER_CONFIGS = {
  brightness: {
    icon: Sun,
    label: "Brightness",
    params: [
      { key: "value", label: "Brightness", min: -100, max: 100, step: 1 },
    ],
  },
  contrast: {
    icon: Contrast,
    label: "Contrast",
    params: [{ key: "value", label: "Contrast", min: -100, max: 100, step: 1 }],
  },
  saturation: {
    icon: Droplet,
    label: "Saturation",
    params: [
      { key: "value", label: "Saturation", min: -100, max: 100, step: 1 },
    ],
  },
  hue: {
    icon: Palette,
    label: "Hue Shift",
    params: [{ key: "value", label: "Hue", min: -180, max: 180, step: 1 }],
  },
  sepia: {
    icon: Sparkles,
    label: "Sepia",
    params: [
      { key: "intensity", label: "Intensity", min: 0, max: 100, step: 1 },
    ],
  },
  vignette: {
    icon: Circle,
    label: "Vignette",
    params: [
      { key: "intensity", label: "Intensity", min: 0, max: 100, step: 1 },
      { key: "radius", label: "Radius", min: 0.1, max: 1, step: 0.01 },
    ],
  },
  grain: {
    icon: Grip,
    label: "Film Grain",
    params: [
      { key: "intensity", label: "Intensity", min: 0, max: 100, step: 1 },
    ],
  },
  curves: {
    icon: TrendingUp,
    label: "Curves",
    params: [
      { key: "shadows", label: "Shadows", min: -100, max: 100, step: 1 },
      { key: "midtones", label: "Midtones", min: -100, max: 100, step: 1 },
      { key: "highlights", label: "Highlights", min: -100, max: 100, step: 1 },
    ],
  },
};

const FILTER_TYPES = Object.keys(FILTER_CONFIGS);

/**
 * Filters panel component
 */
export default function FiltersPanel() {
  const [openFilters, setOpenFilters] = useState({});

  const {
    project,
    selectedCellId,
    updateCell,
    addGlobalFilter,
    updateGlobalFilter,
    removeGlobalFilter,
    toggleGlobalFilter,
    addCellFilter,
    updateCellFilter,
    removeCellFilter,
  } = useCollageStore();

  const { globalFilters, cells } = project;

  const selectedCell = selectedCellId
    ? cells.find((c) => c.id === selectedCellId)
    : null;
  const cellFilters = selectedCell?.filters || [];
  const isTextCell = selectedCell?.type === "text";

  const toggleFilterOpen = (filterId) => {
    setOpenFilters((prev) => ({
      ...prev,
      [filterId]: !prev[filterId],
    }));
  };

  const handleTextUpdate = (key, value) => {
    if (!selectedCellId || !selectedCell) return;
    updateCell(selectedCellId, {
      text: {
        ...selectedCell.text,
        [key]: value,
      },
    });
  };

  const renderFilter = (filter, isGlobal = true) => {
    const config = FILTER_CONFIGS[filter.type];
    if (!config) return null;

    const Icon = config.icon;
    const isOpen = openFilters[filter.id];

    const handleToggle = () => {
      if (isGlobal) {
        toggleGlobalFilter(filter.id);
      } else {
        if (selectedCellId) {
          updateCellFilter(selectedCellId, filter.id, {
            enabled: !filter.enabled,
          });
        }
      }
    };

    const handleUpdate = (key, value) => {
      const newParams = { ...filter.params, [key]: value };
      if (isGlobal) {
        updateGlobalFilter(filter.id, { params: newParams });
      } else if (selectedCellId) {
        updateCellFilter(selectedCellId, filter.id, { params: newParams });
      }
    };

    const handleRemove = () => {
      if (isGlobal) {
        removeGlobalFilter(filter.id);
      } else if (selectedCellId) {
        removeCellFilter(selectedCellId, filter.id);
      }
    };

    return (
      <Collapsible
        key={filter.id}
        open={isOpen}
        onOpenChange={() => toggleFilterOpen(filter.id)}
        className="border rounded-lg overflow-hidden"
      >
        <div className="flex items-center gap-2 p-2 bg-muted/30">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
              {isOpen ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </Button>
          </CollapsibleTrigger>

          <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />

          <span
            className={cn(
              "flex-1 text-sm font-medium truncate",
              !filter.enabled && "text-muted-foreground line-through"
            )}
          >
            {config.label}
          </span>

          <Switch
            checked={filter.enabled}
            onCheckedChange={handleToggle}
            className="shrink-0"
          />

          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
            onClick={handleRemove}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>

        <CollapsibleContent>
          <div className="p-3 space-y-3 bg-background">
            {config.params.map((param) => (
              <div key={param.key} className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">{param.label}</Label>
                  <span className="text-xs text-muted-foreground">
                    {filter.params[param.key] || 0}
                  </span>
                </div>
                <Slider
                  value={[filter.params[param.key] || 0]}
                  onValueChange={([value]) => handleUpdate(param.key, value)}
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  disabled={!filter.enabled}
                />
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  };

  return (
    <div className="w-80 border-l bg-background flex flex-col">
      <Tabs defaultValue="adjust" className="flex-1 flex flex-col">
        <div className="p-2 border-b">
          <TabsList className="w-full">
            <TabsTrigger value="adjust" className="flex-1 text-xs">
              {isTextCell ? (
                <>
                  <Type className="h-3 w-3 mr-1" />
                  Text
                </>
              ) : (
                <>
                  <Paintbrush className="h-3 w-3 mr-1" />
                  Filters
                </>
              )}
            </TabsTrigger>
            <TabsTrigger value="properties" className="flex-1 text-xs">
              <Settings className="h-3 w-3 mr-1" />
              Properties
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="adjust" className="flex-1 mt-0 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-4">
              {isTextCell && selectedCell ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Text Content
                    </Label>
                    <Textarea
                      value={selectedCell.text?.content || ""}
                      onChange={(e) =>
                        handleTextUpdate("content", e.target.value)
                      }
                      placeholder="Enter your text..."
                      className="min-h-24 resize-none"
                    />
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label className="text-xs">Font Family</Label>
                    <Select
                      value={
                        selectedCell.text?.fontFamily || "Inter, sans-serif"
                      }
                      onValueChange={(value) =>
                        handleTextUpdate("fontFamily", value)
                      }
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter, sans-serif">Inter</SelectItem>
                        <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                        <SelectItem value="Georgia, serif">Georgia</SelectItem>
                        <SelectItem value="Times New Roman, serif">
                          Times New Roman
                        </SelectItem>
                        <SelectItem value="Courier New, monospace">
                          Courier New
                        </SelectItem>
                        <SelectItem value="Verdana, sans-serif">
                          Verdana
                        </SelectItem>
                        <SelectItem value="Helvetica, sans-serif">
                          Helvetica
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Font Size</Label>
                      <span className="text-xs text-muted-foreground">
                        {selectedCell.text?.fontSize || 24}px
                      </span>
                    </div>
                    <Slider
                      value={[selectedCell.text?.fontSize || 24]}
                      onValueChange={([value]) =>
                        handleTextUpdate("fontSize", value)
                      }
                      min={8}
                      max={120}
                      step={1}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Style</Label>
                    <div className="flex gap-2">
                      <Button
                        variant={
                          selectedCell.text?.fontWeight === "bold"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="flex-1 h-8"
                        onClick={() =>
                          handleTextUpdate(
                            "fontWeight",
                            selectedCell.text?.fontWeight === "bold"
                              ? "normal"
                              : "bold"
                          )
                        }
                      >
                        <Bold className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={
                          selectedCell.text?.fontStyle === "italic"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="flex-1 h-8"
                        onClick={() =>
                          handleTextUpdate(
                            "fontStyle",
                            selectedCell.text?.fontStyle === "italic"
                              ? "normal"
                              : "italic"
                          )
                        }
                      >
                        <Italic className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Alignment</Label>
                    <div className="flex gap-1">
                      <Button
                        variant={
                          selectedCell.text?.textAlign === "left"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="flex-1 h-8"
                        onClick={() => handleTextUpdate("textAlign", "left")}
                      >
                        <AlignLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={
                          selectedCell.text?.textAlign === "center" ||
                          !selectedCell.text?.textAlign
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="flex-1 h-8"
                        onClick={() => handleTextUpdate("textAlign", "center")}
                      >
                        <AlignCenter className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={
                          selectedCell.text?.textAlign === "right"
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        className="flex-1 h-8"
                        onClick={() => handleTextUpdate("textAlign", "right")}
                      >
                        <AlignRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Colors
                    </Label>
                    <div className="space-y-2">
                      <Label className="text-xs">Text Color</Label>
                      <div className="flex gap-2">
                        <Input
                          type="color"
                          value={selectedCell.text?.textColor || "#000000"}
                          onChange={(e) =>
                            handleTextUpdate("textColor", e.target.value)
                          }
                          className="h-8 w-12 p-1 cursor-pointer"
                        />
                        <Input
                          type="text"
                          value={selectedCell.text?.textColor || "#000000"}
                          onChange={(e) =>
                            handleTextUpdate("textColor", e.target.value)
                          }
                          className="h-8 flex-1 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Background Color</Label>
                      <div className="flex gap-2">
                        <Input
                          type="color"
                          value={
                            selectedCell.text?.backgroundColor || "#ffffff"
                          }
                          onChange={(e) =>
                            handleTextUpdate("backgroundColor", e.target.value)
                          }
                          className="h-8 w-12 p-1 cursor-pointer"
                        />
                        <Input
                          type="text"
                          value={
                            selectedCell.text?.backgroundColor || "#ffffff"
                          }
                          onChange={(e) =>
                            handleTextUpdate("backgroundColor", e.target.value)
                          }
                          className="h-8 flex-1 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Filter controls for non-text cells */
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Global Filters
                      </Label>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {FILTER_TYPES.map((type) => {
                            const config = FILTER_CONFIGS[type];
                            const Icon = config.icon;
                            return (
                              <DropdownMenuItem
                                key={type}
                                onClick={() => addGlobalFilter(type)}
                              >
                                <Icon className="h-4 w-4 mr-2" />
                                {config.label}
                              </DropdownMenuItem>
                            );
                          })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {globalFilters.length === 0 ? (
                      <div className="text-xs text-muted-foreground text-center py-4 border rounded-lg border-dashed">
                        No global filters applied
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {globalFilters.map((filter) =>
                          renderFilter(filter, true)
                        )}
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Cell Filters
                      </Label>
                      {selectedCellId && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {FILTER_TYPES.map((type) => {
                              const config = FILTER_CONFIGS[type];
                              const Icon = config.icon;
                              return (
                                <DropdownMenuItem
                                  key={type}
                                  onClick={() =>
                                    addCellFilter(selectedCellId, type)
                                  }
                                >
                                  <Icon className="h-4 w-4 mr-2" />
                                  {config.label}
                                </DropdownMenuItem>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>

                    {!selectedCellId ? (
                      <div className="text-xs text-muted-foreground text-center py-4 border rounded-lg border-dashed">
                        Select a cell to add filters
                      </div>
                    ) : cellFilters.length === 0 ? (
                      <div className="text-xs text-muted-foreground text-center py-4 border rounded-lg border-dashed">
                        No filters on selected cell
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {cellFilters.map((filter) =>
                          renderFilter(filter, false)
                        )}
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Quick Presets
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-auto py-2 text-xs"
                        onClick={() => {
                          addGlobalFilter("sepia");
                          updateGlobalFilter(
                            project.globalFilters[
                              project.globalFilters.length - 1
                            ]?.id,
                            {
                              params: { intensity: 30 },
                            }
                          );
                        }}
                      >
                        <Sparkles className="h-3 w-3 mr-1" />
                        Vintage
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-auto py-2 text-xs"
                        onClick={() => {
                          addGlobalFilter("contrast");
                          addGlobalFilter("saturation");
                        }}
                      >
                        <Wand2 className="h-3 w-3 mr-1" />
                        Vibrant
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-auto py-2 text-xs"
                        onClick={() => {
                          addGlobalFilter("saturation");
                          updateGlobalFilter(
                            project.globalFilters[
                              project.globalFilters.length - 1
                            ]?.id,
                            {
                              params: { value: -100 },
                            }
                          );
                        }}
                      >
                        <Circle className="h-3 w-3 mr-1" />
                        B&W
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-auto py-2 text-xs"
                        onClick={() => {
                          addGlobalFilter("grain");
                          addGlobalFilter("vignette");
                        }}
                      >
                        <Grip className="h-3 w-3 mr-1" />
                        Film
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="properties" className="flex-1 mt-0 overflow-hidden">
          <ScrollArea className="h-full">
            <CellInspector />
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
