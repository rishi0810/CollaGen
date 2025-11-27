"use client";

import { useRef } from "react";
import { useCollageStore } from "@/lib/store";
import { createThumbnail } from "@/lib/imagePipeline/processor";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Upload,
  Download,
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Trash2,
  Type,
} from "lucide-react";
import TemplateDialog from "./TemplateDialog";
import CanvasDialog from "./CanvasDialog";

export default function Toolbar() {
  const fileInputRef = useRef(null);

  const {
    selectedCellId,
    newProject,
    addAsset,
    addCell,
    addTextCell,
    removeCell,
    setExportDialogOpen,
    undo,
    redo,
    canUndo,
    canRedo,
    zoom,
    setZoom,
    resetView,
    previewMode,
    togglePreviewMode,
    bringForward,
    sendBackward,
  } = useCollageStore();

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);

    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;

      try {
        const { thumbnailUrl, width, height } = await createThumbnail(
          file,
          200
        );

        const asset = {
          id: uuidv4(),
          filename: file.name,
          blobRef: file,
          width,
          height,
          thumbnailUrl,
        };

        addAsset(asset);
      } catch (error) {
        console.error("Error processing file:", error);
      }
    }

    e.target.value = "";
  };

  return (
    <div className="h-14 border-b bg-background flex items-center px-4 gap-2">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (
              confirm("Create a new project? Unsaved changes will be lost.")
            ) {
              newProject();
            }
          }}
        >
          <Plus className="w-4 h-4 mr-1" />
          New
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileUpload}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-4 h-4 mr-1" />
          Upload
        </Button>
      </div>

      <Separator orientation="vertical" className="h-8 mx-2" />

      <TemplateDialog />

      <CanvasDialog />

      <Separator orientation="vertical" className="h-8 mx-2" />

      <Button
        variant="ghost"
        size="sm"
        onClick={() => addCell({})}
        title="Add new cell"
      >
        <Plus className="w-4 h-4 mr-1" />
        Cell
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => addTextCell({})}
        title="Add text cell"
      >
        <Type className="w-4 h-4 mr-1" />
        Text
      </Button>

      {selectedCellId && (
        <>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => bringForward(selectedCellId)}
            title="Bring forward"
          >
            <ChevronUp className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => sendBackward(selectedCellId)}
            title="Send backward"
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeCell(selectedCellId)}
            title="Delete cell"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </>
      )}

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom(zoom - 0.1)}
          disabled={zoom <= 0.2}
          title="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <span className="text-xs w-12 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom(zoom + 0.1)}
          disabled={zoom >= 3}
          title="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={resetView}
          title="Reset view"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>

        <Separator orientation="vertical" className="h-8 mx-2" />

        <Button
          variant="ghost"
          size="icon"
          onClick={togglePreviewMode}
          title={previewMode ? "Exit preview" : "Preview mode"}
        >
          {previewMode ? (
            <EyeOff className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4" />
          )}
        </Button>

        <Separator orientation="vertical" className="h-8 mx-2" />

        <Button
          variant="ghost"
          size="icon"
          onClick={undo}
          disabled={!canUndo()}
          title="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={redo}
          disabled={!canRedo()}
          title="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </Button>

        <Separator orientation="vertical" className="h-8 mx-2" />

        <Button
          variant="default"
          size="sm"
          onClick={() => setExportDialogOpen(true)}
        >
          <Download className="w-4 h-4 mr-1" />
          Export
        </Button>
      </div>
    </div>
  );
}
