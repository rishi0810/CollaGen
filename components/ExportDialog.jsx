"use client";

import { useState } from "react";
import { useCollageStore } from "@/lib/store";
import {
  exportCollage,
  downloadBlob,
  getFileExtension,
} from "@/lib/imagePipeline/exporter";
import { EXPORT_FORMATS } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { Download, Loader2 } from "lucide-react";

export default function ExportDialog() {
  const { project, isExportDialogOpen, setExportDialogOpen } =
    useCollageStore();

  const [format, setFormat] = useState("png");
  const [quality, setQuality] = useState(92);
  const [scale, setScale] = useState(1);
  const [filename, setFilename] = useState("collage");
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const selectedFormat = EXPORT_FORMATS.find((f) => f.id === format);
  const outputWidth = Math.round(project.canvasWidth * scale);
  const outputHeight = Math.round(project.canvasHeight * scale);

  const handleExport = async () => {
    setIsExporting(true);
    setProgress(10);

    try {
      setProgress(30);

      const blob = await exportCollage(project, {
        format,
        quality: quality / 100,
        scale,
      });

      setProgress(80);

      const ext = getFileExtension(format);
      const fullFilename = `${filename}${ext}`;

      downloadBlob(blob, fullFilename);

      setProgress(100);

      setTimeout(() => {
        setExportDialogOpen(false);
        setIsExporting(false);
        setProgress(0);
      }, 500);
    } catch (error) {
      console.error("Export failed:", error);
      setIsExporting(false);
      setProgress(0);
      alert("Export failed. Please try again.");
    }
  };

  return (
    <Dialog open={isExportDialogOpen} onOpenChange={setExportDialogOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Collage</DialogTitle>
          <DialogDescription>
            Configure export settings and download your collage.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="filename">Filename</Label>
            <Input
              id="filename"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="collage"
            />
          </div>

          <div className="space-y-3">
            <Label>Format</Label>
            <RadioGroup value={format} onValueChange={setFormat}>
              {EXPORT_FORMATS.map((fmt) => (
                <div key={fmt.id} className="flex items-center space-x-2">
                  <RadioGroupItem value={fmt.id} id={fmt.id} />
                  <Label
                    htmlFor={fmt.id}
                    className="font-normal cursor-pointer"
                  >
                    {fmt.name}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {selectedFormat?.hasQuality && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Quality</Label>
                <span className="text-sm text-muted-foreground">
                  {quality}%
                </span>
              </div>
              <Slider
                value={[quality]}
                onValueChange={([val]) => setQuality(val)}
                min={10}
                max={100}
                step={1}
              />
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Scale</Label>
              <span className="text-sm text-muted-foreground">
                {Math.round(scale * 100)}%
              </span>
            </div>
            <Slider
              value={[scale]}
              onValueChange={([val]) => setScale(val)}
              min={0.25}
              max={2}
              step={0.25}
            />
          </div>

          <div className="rounded-lg bg-muted p-3">
            <div className="text-sm font-medium">Output Dimensions</div>
            <div className="text-2xl font-bold mt-1">
              {outputWidth} × {outputHeight}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                px
              </span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {Math.round(((outputWidth * outputHeight) / 1000000) * 10) / 10}{" "}
              megapixels
            </div>
          </div>

          {isExporting && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-xs text-center text-muted-foreground">
                Exporting...
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setExportDialogOpen(false)}
            disabled={isExporting}
          >
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Export
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
