"use client";

import Toolbar from "@/components/Toolbar";
import CollageCanvas from "@/components/CollageCanvas";
import AssetPanel from "@/components/AssetPanel";
import FiltersPanel from "@/components/FiltersPanel";
import ExportDialog from "@/components/ExportDialog";
import { useCollageStore } from "@/lib/store";
import { useEffect, useCallback } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function Home() {
  const {
    isAssetsPanelOpen,
    isFiltersPanelOpen,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useCollageStore();

  const handleKeyDown = useCallback(
    (e) => {
      const isMod = e.metaKey || e.ctrlKey;

      if (isMod && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          if (canRedo()) redo();
        } else {
          if (canUndo()) undo();
        }
      }
      if (e.key === "Escape") {
        useCollageStore.getState().deselectCell();
      }
    },
    [undo, redo, canUndo, canRedo]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <TooltipProvider>
      <div className="h-screen flex flex-col overflow-hidden">
        <Toolbar />

        <div className="flex-1 flex overflow-hidden">
          {isAssetsPanelOpen && <AssetPanel />}

          <CollageCanvas />

          {isFiltersPanelOpen && <FiltersPanel />}
        </div>

        <ExportDialog />
      </div>
    </TooltipProvider>
  );
}
