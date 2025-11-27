"use client";

import { useRef } from "react";
import { useCollageStore } from "@/lib/store";
import { createThumbnail } from "@/lib/imagePipeline/processor";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Upload, Image as ImageIcon, X } from "lucide-react";

export default function AssetPanel() {
  const fileInputRef = useRef(null);

  const { project, selectedAssetId, selectAsset, addAsset, removeAsset } =
    useCollageStore();

  const { assets } = project;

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

  const handleDragStart = (e, asset) => {
    e.dataTransfer.setData("assetId", asset.id);
    e.dataTransfer.effectAllowed = "copy";
    selectAsset(asset.id);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);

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
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  return (
    <div className="w-64 border-r bg-background flex flex-col">
      <div className="p-3 border-b">
        <h2 className="font-semibold text-sm">Assets</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Drag images to cells
        </p>
      </div>

      <div className="p-3 border-b">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileUpload}
        />
        <Button
          variant="outline"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload Images
        </Button>
      </div>

      <ScrollArea className="flex-1">
        {assets.length === 0 ? (
          <div
            className="p-6 m-3 border-2 border-dashed rounded-lg text-center"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <ImageIcon className="w-10 h-10 mx-auto text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground mt-2">
              Drop images here or click Upload
            </p>
          </div>
        ) : (
          <div
            className="p-3 grid grid-cols-2 gap-2"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {assets.map((asset) => (
              <div
                key={asset.id}
                className={cn(
                  "relative group aspect-square rounded-lg overflow-hidden cursor-grab border-2 transition-colors",
                  selectedAssetId === asset.id
                    ? "border-primary"
                    : "border-transparent hover:border-primary/50"
                )}
                draggable
                onDragStart={(e) => handleDragStart(e, asset)}
                onClick={() => selectAsset(asset.id)}
              >
                {asset.thumbnailUrl ? (
                  <img
                    src={asset.thumbnailUrl}
                    alt={asset.filename}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}

                <button
                  className="absolute top-1 right-1 p-1 rounded-full bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive hover:text-destructive-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeAsset(asset.id);
                  }}
                >
                  <X className="w-3 h-3" />
                </button>

                <div className="absolute bottom-1 left-1 right-1 text-[10px] text-white bg-black/60 rounded px-1 py-0.5 truncate">
                  {asset.width}×{asset.height}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {assets.length > 0 && (
        <div className="p-2 border-t text-xs text-muted-foreground text-center">
          {assets.length} image{assets.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
