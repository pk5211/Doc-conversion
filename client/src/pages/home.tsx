import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Zap, Shield, Download, CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@lib/queryClient";
import type { Conversion } from "@shared/schema";
import { supportedFormats } from "@shared/schema";

const SUPPORTED_FORMATS = ["pdf", "docx", "xlsx", "jpg", "png", "txt"];
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const features = [
  {
    icon: Zap,
    title: "Fast Conversion",
    description: "Convert your documents in seconds with our optimized processing engine.",
  },
  {
    icon: FileText,
    title: "Multiple Formats",
    description: "Support for PDF, Word, Excel, and image formats.",
  },
  {
    icon: Shield,
    title: "Secure Processing",
    description: "Your files are encrypted and automatically deleted after conversion.",
  },
  {
    icon: Download,
    title: "Download Instantly",
    description: "Get your converted files immediately with one click download.",
  },
  {
    icon: CheckCircle,
    title: "Preserve Formatting",
    description: "Maintain your document structure and styling during conversion.",
  },
  {
    icon: Clock,
    title: "No Registration",
    description: "Start converting immediately without creating an account.",
  },
];

const howItWorks = [
  {
    step: 1,
    title: "Upload Document",
    description: "Drag and drop or click to select your file",
  },
  {
    step: 2,
    title: "Select Format",
    description: "Choose the format you want to convert to",
  },
  {
    step: 3,
    title: "Download Result",
    description: "Get your converted file instantly",
  },
];

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<string>("");
  const [conversionId, setConversionId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: conversion, isLoading: isPolling } = useQuery<Conversion>({
    queryKey: ["/api/conversions", conversionId],
    enabled: !!conversionId,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data?.status === "completed" || data?.status === "failed") {
        return false;
      }
      return 1000;
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: { file: File; targetFormat: string }) => {
      const formData = new FormData();
      formData.append("file", data.file);
      formData.append("targetFormat", data.targetFormat);

      const response = await fetch("/api/convert", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }

      return response.json();
    },
    onSuccess: (data) => {
      setConversionId(data.id);
      toast({
        title: "Upload successful",
        description: "Your file is being converted...",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message,
      });
    },
  });

  const isConverting = conversion?.status === "processing" || uploadMutation.isPending;

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      if (file.size > MAX_FILE_SIZE) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Maximum file size is 50MB",
        });
        return;
      }

      setSelectedFile(file);
      setTargetFormat("");
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "text/plain": [".txt"],
    },
  });

  const handleConvert = () => {
    if (!selectedFile || !targetFormat) return;
    uploadMutation.mutate({ file: selectedFile, targetFormat });
  };

  const handleDownload = async () => {
    if (!conversionId) return;
    
    const response = await fetch(`/api/conversions/${conversionId}/download`);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = conversion?.originalFilename.replace(/\.[^.]+$/, `.${targetFormat}`) || "converted-file";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    toast({
      title: "Download started",
      description: "Your converted file is downloading",
    });
  };

  const handleConvertAnother = () => {
    setSelectedFile(null);
    setTargetFormat("");
    setConversionId(null);
  };

  const getFileExtension = (filename: string) => {
    return filename.split(".").pop()?.toLowerCase() || "";
  };

  const getAvailableFormats = (sourceFormat: string) => {
    return supportedFormats[sourceFormat as keyof typeof supportedFormats] || [];
  };

  if (conversion?.status === "completed") {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12 max-w-4xl">
          <Card className="overflow-hidden">
            <CardContent className="p-8 md:p-12 text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-semibold mb-3" data-testid="text-conversion-success">
                Conversion Successful!
              </h1>
              <p className="text-muted-foreground mb-8">
                Your file has been converted and is ready to download
              </p>

              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
                    <div className="text-left">
                      <p className="font-medium" data-testid="text-filename">{conversion.originalFilename}</p>
                      <p className="text-sm text-muted-foreground">{conversion.originalSize}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="uppercase" data-testid="badge-original-format">
                        {conversion.originalFormat}
                      </Badge>
                      <span className="text-muted-foreground">→</span>
                      <Badge variant="secondary" className="uppercase" data-testid="badge-target-format">
                        {conversion.targetFormat}
                      </Badge>
                    </div>
                  </div>

                  {conversion.convertedContent && (
                    <div className="mt-6 p-4 bg-muted rounded-lg text-left">
                      <p className="text-sm font-medium mb-2">Content Preview:</p>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap" data-testid="text-content-preview">
                        {conversion.convertedContent.substring(0, 500)}
                        {conversion.convertedContent.length > 500 ? "..." : ""}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={handleDownload} 
                  size="lg" 
                  className="min-w-[200px]"
                  data-testid="button-download"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download File
                </Button>
                <Button 
                  onClick={handleConvertAnother} 
                  variant="outline" 
                  size="lg"
                  data-testid="button-convert-another"
                >
                  Convert Another
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isConverting) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardContent className="p-8 md:p-12 text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                  <FileText className="w-10 h-10 text-primary" />
                </div>
              </div>
              
              <h2 className="text-2xl font-semibold mb-3" data-testid="text-converting">
                Converting your document...
              </h2>
              <p className="text-muted-foreground mb-6">
                This should only take a few seconds
              </p>

              <Progress value={65} className="mb-6" />

              {selectedFile && (
                <Card className="mb-6">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="text-left">
                        <p className="font-medium text-sm">{selectedFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="uppercase text-xs">
                          {getFileExtension(selectedFile.name)}
                        </Badge>
                        <span className="text-muted-foreground text-xs">→</span>
                        <Badge variant="secondary" className="uppercase text-xs">
                          {targetFormat}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (conversion?.status === "failed") {
    const errorMessage = conversion.convertedContent || "We encountered an error while converting your file.";
    
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardContent className="p-8 md:p-12 text-center">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
                  <FileText className="w-10 h-10 text-destructive" />
                </div>
              </div>
              
              <h2 className="text-2xl font-semibold mb-3" data-testid="text-conversion-failed">Conversion Failed</h2>
              <p className="text-muted-foreground mb-4">
                {errorMessage}
              </p>
              <p className="text-sm text-muted-foreground mb-8">
                Please try again or contact support if the problem persists.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={handleConvertAnother} size="lg" data-testid="button-try-again">
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-gradient-to-br from-primary/5 via-background to-background overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto px-4 py-16 md:py-24 relative">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-semibold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Convert Your Documents <span className="text-primary">Instantly</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Fast, free, and secure document conversion. Transform PDFs, Word, Excel, and images with ease.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Trusted by 50,000+ users • Secure & Private</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Card className="mb-12">
          <CardContent className="p-8 md:p-12">
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-2xl p-12 md:p-16 text-center cursor-pointer
                transition-all duration-200
                ${isDragActive 
                  ? "border-primary bg-primary/5 scale-[1.02]" 
                  : "border-border hover-elevate"
                }
              `}
              data-testid="dropzone-upload"
            >
              <input {...getInputProps()} />
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <Upload className="w-10 h-10 text-primary" />
                </div>
              </div>
              
              {selectedFile ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-3 bg-muted px-6 py-3 rounded-lg">
                    <FileText className="w-5 h-5 text-primary" />
                    <div className="text-left">
                      <p className="font-medium" data-testid="text-selected-filename">{selectedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Click or drag to replace the file
                  </p>
                </div>
              ) : (
                <>
                  <h3 className="text-xl font-medium mb-2">
                    {isDragActive ? "Drop your file here" : "Drag & drop your file here"}
                  </h3>
                  <p className="text-muted-foreground mb-4">or click to browse</p>
                  <div className="flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
                    {SUPPORTED_FORMATS.map((format) => (
                      <Badge key={format} variant="outline" className="uppercase">
                        {format}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">Maximum file size: 50MB</p>
                </>
              )}
            </div>

            {selectedFile && (
              <div className="mt-8 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Convert to:
                  </label>
                  <Select value={targetFormat} onValueChange={setTargetFormat}>
                    <SelectTrigger className="w-full" data-testid="select-target-format">
                      <SelectValue placeholder="Select target format" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableFormats(getFileExtension(selectedFile.name)).map((format) => (
                        <SelectItem key={format} value={format} data-testid={`option-format-${format}`}>
                          {format.toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleConvert}
                  disabled={!targetFormat || uploadMutation.isPending}
                  className="w-full"
                  size="lg"
                  data-testid="button-convert"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Convert Now"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mb-16">
          <h2 className="text-3xl font-semibold text-center mb-12">Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="hover-elevate">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-3xl font-semibold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step) => (
              <div key={step.step} className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-semibold mx-auto mb-4">
                  {step.step}
                </div>
                <h3 className="text-xl font-medium mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-semibold mb-2">Document Converter</h3>
              <p className="text-muted-foreground text-sm">
                Fast, secure, and free document conversion for everyone.
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-4">
                Converted 1M+ documents this month
              </p>
              <div className="flex justify-end gap-4 text-sm">
                <a href="#" className="text-muted-foreground hover:text-foreground">Privacy</a>
                <a href="#" className="text-muted-foreground hover:text-foreground">Terms</a>
              </div>
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            © 2024 Document Converter. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
