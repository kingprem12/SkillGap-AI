import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { extractTextFromPDF } from '@/lib/pdf-parser';

interface PDFUploadProps {
  onTextExtracted: (text: string) => void;
}

export default function PDFUpload({ onTextExtracted }: PDFUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const processFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setFileName(file.name);

    try {
      const text = await extractTextFromPDF(file);
      if (text.trim().length < 50) {
        setError('Could not extract enough text. Try a different PDF or paste manually.');
        return;
      }
      onTextExtracted(text);
    } catch (err) {
      console.error('PDF parsing error:', err);
      setError('Failed to parse PDF. Try pasting your resume text instead.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const clearFile = () => {
    setFileName(null);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {!fileName && !isProcessing ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-xl p-8 text-center
              transition-all cursor-pointer
              ${isDragging 
                ? 'border-primary bg-primary/10' 
                : 'border-border/50 hover:border-primary/50 hover:bg-secondary/30'
              }
            `}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              data-testid="input-pdf-upload"
            />
            <div className="flex flex-col items-center gap-3">
              <div className={`
                w-14 h-14 rounded-xl flex items-center justify-center
                ${isDragging ? 'gradient-primary' : 'bg-secondary/50'}
              `}>
                <Upload className={`w-7 h-7 ${isDragging ? 'text-white' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <p className="font-medium mb-1">
                  {isDragging ? 'Drop your PDF here' : 'Upload PDF Resume'}
                </p>
                <p className="text-sm text-muted-foreground">
                  Drag & drop or click to browse
                </p>
              </div>
              <p className="text-xs text-muted-foreground">PDF files up to 10MB</p>
            </div>
          </motion.div>
        ) : isProcessing ? (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="border-2 border-primary/30 rounded-xl p-8 text-center bg-primary/5"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center">
                <Loader2 className="w-7 h-7 text-white animate-spin" />
              </div>
              <div>
                <p className="font-medium mb-1">Extracting text...</p>
                <p className="text-sm text-muted-foreground">{fileName}</p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="uploaded"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`
              border-2 rounded-xl p-6
              ${error ? 'border-destructive/30 bg-destructive/5' : 'border-accent/30 bg-accent/5'}
            `}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center
                  ${error ? 'bg-destructive/20' : 'bg-accent/20'}
                `}>
                  {error ? (
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-accent" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    {fileName}
                  </p>
                  <p className={`text-xs ${error ? 'text-destructive' : 'text-accent'}`}>
                    {error || 'Text extracted successfully'}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={clearFile}
                className="text-muted-foreground hover:text-foreground"
                data-testid="button-clear-pdf"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
