import React, { useRef, useState } from 'react';
import { Upload, FileUp, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

const UploadSection = ({ onUploadSuccess }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  const handleFileSelect = async (e) => {
    if (e.target.files.length > 0) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    // Validate file type
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
      alert("Please upload a CSV or Excel file.");
      return;
    }

    setIsUploading(true);
    try {
      await onUploadSuccess(file);
    } catch (error) {
      console.error("Upload failed", error);
      alert("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto mt-20"
    >
      <div
        className={cn(
          "relative border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 cursor-pointer group bg-card",
          isDragging ? "border-primary bg-primary/5 scale-105" : "border-border hover:border-primary/50"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".csv,.xlsx"
          onChange={handleFileSelect}
        />

        <div className="flex flex-col items-center justify-center gap-4">
          <div className={cn(
            "p-4 rounded-full bg-secondary transition-colors duration-300",
            isDragging ? "bg-primary/20 text-primary" : "text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
          )}>
            {isUploading ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              <FileUp className="w-8 h-8" />
            )}
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-semibold">
              {isUploading ? "Uploading..." : "Upload your dataset"}
            </h3>
            <p className="text-sm text-muted-foreground">
              Drag and drop your CSV or Excel file here, or click to browse
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default UploadSection;
