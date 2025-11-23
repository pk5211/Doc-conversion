import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { storage } from "./storage";
import { performConversion, formatFileSize } from "./conversion";
import { insertConversionSchema, supportedFormats } from "@shared/schema";

const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  await fs.mkdir("uploads", { recursive: true });
  await fs.mkdir("converted", { recursive: true });

  app.post("/api/convert", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const targetFormat = req.body.targetFormat;
      if (!targetFormat) {
        return res.status(400).json({ message: "Target format is required" });
      }

      const originalFormat = path.extname(req.file.originalname).slice(1).toLowerCase();
      const originalSize = await formatFileSize(req.file.size);

      if (!(originalFormat in supportedFormats)) {
        await fs.unlink(req.file.path).catch(() => {});
        return res.status(400).json({ message: `Unsupported source format: ${originalFormat}` });
      }

      const availableTargets = supportedFormats[originalFormat as keyof typeof supportedFormats];
      if (!availableTargets.includes(targetFormat)) {
        await fs.unlink(req.file.path).catch(() => {});
        return res.status(400).json({ 
          message: `Unsupported conversion: ${originalFormat} to ${targetFormat}` 
        });
      }

      const conversion = await storage.createConversion({
        originalFilename: req.file.originalname,
        originalFormat,
        targetFormat,
        originalSize,
        status: "pending",
        filePath: req.file.path,
        convertedSize: null,
        convertedContent: null,
        convertedFilePath: null,
      });

      res.json(conversion);

      setImmediate(async () => {
        try {
          await storage.updateConversion(conversion.id, { status: "processing" });

          const outputFilename = `${path.parse(req.file!.originalname).name}.${targetFormat}`;
          const outputPath = path.join("converted", `${conversion.id}.${targetFormat}`);

          const extractedText = await performConversion(
            req.file!.path,
            originalFormat,
            targetFormat,
            outputPath
          );

          const outputStats = await fs.stat(outputPath);
          const convertedSize = await formatFileSize(outputStats.size);

          await storage.updateConversion(conversion.id, {
            status: "completed",
            convertedContent: extractedText.substring(0, 2000),
            convertedFilePath: outputPath,
            convertedSize,
          });

          await fs.unlink(req.file!.path).catch(() => {});
        } catch (error: any) {
          console.error("Conversion error:", error);
          const errorMessage = error.message || "Conversion failed";
          await storage.updateConversion(conversion.id, { 
            status: "failed",
            convertedContent: errorMessage,
          });
          await fs.unlink(req.file!.path).catch(() => {});
        }
      });
    } catch (error: any) {
      console.error("Upload error:", error);
      res.status(500).json({ message: error.message || "Upload failed" });
    }
  });

  app.get("/api/conversions/:id", async (req, res) => {
    try {
      const conversion = await storage.getConversion(req.params.id);
      if (!conversion) {
        return res.status(404).json({ message: "Conversion not found" });
      }
      res.json(conversion);
    } catch (error: any) {
      console.error("Get conversion error:", error);
      res.status(500).json({ message: error.message || "Failed to get conversion" });
    }
  });

  app.get("/api/conversions/:id/download", async (req, res) => {
    try {
      const conversion = await storage.getConversion(req.params.id);
      
      if (!conversion) {
        return res.status(404).json({ message: "Conversion not found" });
      }

      if (conversion.status !== "completed" || !conversion.convertedFilePath) {
        return res.status(400).json({ message: "Conversion not completed" });
      }

      const filename = `${path.parse(conversion.originalFilename).name}.${conversion.targetFormat}`;
      
      res.download(conversion.convertedFilePath, filename, async (err) => {
        if (err) {
          console.error("Download error:", err);
        }
        
        if (conversion.convertedFilePath) {
          await fs.unlink(conversion.convertedFilePath).catch(() => {});
        }
      });
    } catch (error: any) {
      console.error("Download error:", error);
      res.status(500).json({ message: error.message || "Download failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
