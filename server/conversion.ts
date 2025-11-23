import fs from "fs/promises";
import path from "path";
import { createRequire } from "module";
import mammoth from "mammoth";
import XLSX from "xlsx";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Document, Packer, Paragraph, TextRun } from "docx";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

export async function extractTextFromPDF(filePath: string): Promise<string> {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

export async function extractTextFromDocx(filePath: string): Promise<string> {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

export async function extractTextFromXlsx(filePath: string): Promise<string> {
  const workbook = XLSX.readFile(filePath);
  let text = "";
  
  workbook.SheetNames.forEach((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];
    const sheetData = XLSX.utils.sheet_to_csv(worksheet);
    text += `Sheet: ${sheetName}\n${sheetData}\n\n`;
  });
  
  return text;
}

export async function convertTextToPDF(text: string, outputPath: string): Promise<void> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  const lines = text.split("\n");
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 50;
  const fontSize = 11;
  const lineHeight = fontSize * 1.3;
  const maxWidth = pageWidth - (margin * 2);
  const charsPerLine = Math.floor(maxWidth / (fontSize * 0.5));
  
  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let yPosition = pageHeight - margin;
  
  for (const line of lines) {
    if (yPosition < margin + lineHeight) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      yPosition = pageHeight - margin;
    }
    
    const trimmedLine = line.trim();
    if (!trimmedLine) {
      yPosition -= lineHeight;
      continue;
    }
    
    const words = trimmedLine.split(" ");
    let currentLine = "";
    
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      
      if (testLine.length > charsPerLine) {
        if (currentLine) {
          page.drawText(currentLine, {
            x: margin,
            y: yPosition,
            size: fontSize,
            font,
            color: rgb(0, 0, 0),
          });
          yPosition -= lineHeight;
          
          if (yPosition < margin + lineHeight) {
            page = pdfDoc.addPage([pageWidth, pageHeight]);
            yPosition = pageHeight - margin;
          }
        }
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      page.drawText(currentLine, {
        x: margin,
        y: yPosition,
        size: fontSize,
        font,
        color: rgb(0, 0, 0),
      });
      yPosition -= lineHeight;
    }
  }
  
  const pdfBytes = await pdfDoc.save();
  await fs.writeFile(outputPath, pdfBytes);
}

export async function convertTextToDocx(text: string, outputPath: string): Promise<void> {
  const paragraphs = text.split("\n").map(line => 
    new Paragraph({
      children: [new TextRun(line || " ")],
    })
  );

  const doc = new Document({
    sections: [{
      properties: {},
      children: paragraphs.length > 0 ? paragraphs : [new Paragraph({ children: [new TextRun(" ")] })],
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  await fs.writeFile(outputPath, buffer);
}

export async function convertXlsxToCsv(filePath: string, outputPath: string): Promise<void> {
  const workbook = XLSX.readFile(filePath);
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  await fs.writeFile(outputPath, csv);
}

export async function convertImageToPDF(imagePath: string, outputPath: string): Promise<void> {
  const pdfDoc = await PDFDocument.create();
  const imageBytes = await fs.readFile(imagePath);
  
  let image;
  if (imagePath.toLowerCase().endsWith(".png")) {
    image = await pdfDoc.embedPng(imageBytes);
  } else {
    image = await pdfDoc.embedJpg(imageBytes);
  }
  
  const page = pdfDoc.addPage([image.width, image.height]);
  page.drawImage(image, {
    x: 0,
    y: 0,
    width: image.width,
    height: image.height,
  });
  
  const pdfBytes = await pdfDoc.save();
  await fs.writeFile(outputPath, pdfBytes);
}

export async function convertImage(inputPath: string, targetFormat: string, outputPath: string): Promise<void> {
  const image = sharp(inputPath);
  
  if (targetFormat === "png") {
    await image.png().toFile(outputPath);
  } else if (targetFormat === "jpg" || targetFormat === "jpeg") {
    await image.jpeg({ quality: 90 }).toFile(outputPath);
  } else {
    throw new Error(`Unsupported image target format: ${targetFormat}`);
  }
}

export async function performConversion(
  inputPath: string,
  sourceFormat: string,
  targetFormat: string,
  outputPath: string
): Promise<string> {
  let extractedText = "";
  
  if (sourceFormat === "pdf") {
    extractedText = await extractTextFromPDF(inputPath);
  } else if (sourceFormat === "docx") {
    extractedText = await extractTextFromDocx(inputPath);
  } else if (sourceFormat === "xlsx") {
    extractedText = await extractTextFromXlsx(inputPath);
  } else if (sourceFormat === "txt") {
    extractedText = await fs.readFile(inputPath, "utf-8");
  } else if (["jpg", "jpeg", "png"].includes(sourceFormat)) {
    if (targetFormat === "pdf") {
      await convertImageToPDF(inputPath, outputPath);
      return "Image converted to PDF";
    } else if (["jpg", "jpeg", "png"].includes(targetFormat)) {
      await convertImage(inputPath, targetFormat, outputPath);
      return "Image format converted";
    }
  }
  
  if (targetFormat === "txt") {
    await fs.writeFile(outputPath, extractedText);
  } else if (targetFormat === "pdf") {
    await convertTextToPDF(extractedText, outputPath);
  } else if (targetFormat === "docx") {
    await convertTextToDocx(extractedText, outputPath);
  } else if (targetFormat === "csv" && sourceFormat === "xlsx") {
    await convertXlsxToCsv(inputPath, outputPath);
    extractedText = await fs.readFile(outputPath, "utf-8");
  }
  
  return extractedText;
}

export async function formatFileSize(bytes: number): Promise<string> {
  if (bytes < 1024) return bytes + " Bytes";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}
