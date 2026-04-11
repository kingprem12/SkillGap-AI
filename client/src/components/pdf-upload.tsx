import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, Loader2, CheckCircle2, AlertCircle, FileWarning } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { extractTextFromPDF } from '@/lib/pdf-parser';

interface PDFUploadProps {
  onTextExtracted: (text: string) => void;
}

export default function PDFUpload({ onTextExtracted }: PDFUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFallback, setShowFallback] = useState(false);
  const [manualText, setManualText] = useState('');

  const processFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setFileName(file.name);
    setShowFallback(false);

    try {
      const text = await extractTextFromPDF(file);
      if (!text || text.trim().length < 50) {
        throw new Error('Insufficient text extracted. The PDF might be scanned or image-based.');
      }
      onTextExtracted(text);
    } catch (err: any) {
      console.error('PDF parsing error:', err);
      setError(err.message || 'Failed to parse PDF document.');
      setShowFallback(true);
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
    setShowFallback(false);
    setManualText('');
  };

  const handleManualSubmit = () => {
    if (manualText.trim().length < 50) {
      setError('Please paste at least a few sentences of your resume.');
      return;
    }
    onTextExtracted(manualText);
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
              ${error ? 'border-border/50 bg-secondary/30' : 'border-accent/30 bg-accent/5'}
            `}
          >
            <div className="flex items-start gap-4">
              <div className={`
                w-10 h-10 rounded-lg flex flex-shrink-0 items-center justify-center
                ${error ? 'bg-destructive/20' : 'bg-accent/20'}
              `}>
                {error ? (
                  <AlertCircle className="w-5 h-5 text-destructive" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-accent" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-sm flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="truncate">{fileName}</span>
                  </p>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={clearFile}
                    className="h-6 w-6 text-muted-foreground hover:text-foreground shrink-0 -mt-1 -mr-2"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                
                {error ? (
                  <div className="space-y-3 mt-3">
                    <p className="text-sm text-destructive font-medium">{error}</p>
                    <div className="text-xs text-muted-foreground bg-background/50 p-3 rounded-lg border border-border/50 space-y-1">
                      <p className="font-medium mb-2">Troubleshooting tips:</p>
                      <ul className="list-disc pl-4 space-y-1">
                        <li>Ensure the PDF is not password protected</li>
                        <li>Check if it's a scanned document (image-only)</li>
                        <li>Try saving as a standard PDF/A format</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-accent">Text extracted successfully</p>
                )}
              </div>
            </div>
            
            {showFallback && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 pt-4 border-t border-border/50"
              >
                <div className="space-y-3">
                  <p className="text-sm font-medium">Fallback: Paste your resume text</p>
                  <Textarea 
                    placeholder="Paste the plain text content of your resume here..."
                    className="min-h-[150px] font-mono text-sm resize-y bg-background/50"
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button onClick={handleManualSubmit} disabled={manualText.length < 50}>
                      Analyze Pasted Text
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
