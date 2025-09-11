import React, { useState, useRef } from 'react';
import { X, Upload, FileText, Brain } from 'lucide-react';

interface PDFFlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateFlashcards: (pdfFile: File | null, prompt: string) => void;
}

const PDFFlashcardsModal: React.FC<PDFFlashcardsModalProps> = ({ 
  isOpen, 
  onClose, 
  onCreateFlashcards 
}) => {
  const [selectedPDF, setSelectedPDF] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedPDF(file);
    } else {
      alert('Please select a valid PDF file');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    const file = files[0];
    
    if (file && file.type === 'application/pdf') {
      setSelectedPDF(file);
    } else {
      alert('Please drop a valid PDF file');
    }
  };

  const handleCreateFlashcards = () => {
    onCreateFlashcards(selectedPDF, prompt);
    handleClose();
  };

  const handleClose = () => {
    setSelectedPDF(null);
    setPrompt('');
    setIsDragOver(false);
    onClose();
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      <div className="relative bg-[#1A1A1A] border border-gray-800 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-green-500" />
            <h2 className="text-xl font-semibold text-white">PDF → Flashcards</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* PDF Upload Section */}
        <div className="mb-6">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          {selectedPDF ? (
            <div className="border border-gray-700 rounded-lg p-4 bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500 rounded-lg">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{selectedPDF.name}</p>
                  <p className="text-gray-400 text-sm">{formatFileSize(selectedPDF.size)}</p>
                </div>
                <button
                  onClick={() => setSelectedPDF(null)}
                  className="p-1 hover:bg-gray-700 rounded transition-colors"
                >
                  <X className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`
                w-full h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-3 transition-all cursor-pointer
                ${isDragOver 
                  ? 'border-green-500 bg-green-500/10' 
                  : 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/50'
                }
              `}
            >
              <div className={`p-3 rounded-full transition-colors ${
                isDragOver ? 'bg-green-500' : 'bg-gray-800 hover:bg-gray-700'
              }`}>
                <Upload className={`h-6 w-6 ${
                  isDragOver ? 'text-white' : 'text-gray-400'
                }`} />
              </div>
              <div className="text-center">
                <p className="text-gray-300 font-medium">
                  {isDragOver ? 'Drop PDF here' : 'Choose PDF or drag & drop'}
                </p>
                <p className="text-gray-500 text-sm">PDF files up to 50MB</p>
              </div>
            </div>
          )}
        </div>

        {/* Prompt Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Prompt (optional)
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="What type of flashcards should I create? (e.g., key concepts, definitions, formulas, etc.)"
            className="w-full h-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Create Flashcards Button */}
        <button
          onClick={handleCreateFlashcards}
          disabled={!selectedPDF}
          className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900"
        >
          Create Flashcards
        </button>
      </div>
    </div>
  );
};

export default PDFFlashcardsModal;