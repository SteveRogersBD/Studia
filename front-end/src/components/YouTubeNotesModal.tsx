import React, { useState } from 'react';
import { X, Youtube, ExternalLink } from 'lucide-react';

interface YouTubeNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateNote: (videoUrl: string, prompt: string) => void;
}

const YouTubeNotesModal: React.FC<YouTubeNotesModalProps> = ({ 
  isOpen, 
  onClose, 
  onCreateNote 
}) => {
  const [videoUrl, setVideoUrl] = useState('');
  const [prompt, setPrompt] = useState('');
  const [videoId, setVideoId] = useState<string | null>(null);

  const extractVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return null;
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setVideoUrl(url);
    
    if (url) {
      const id = extractVideoId(url);
      setVideoId(id);
    } else {
      setVideoId(null);
    }
  };

  const handleCreateNote = () => {
    if (videoUrl.trim()) {
      onCreateNote(videoUrl.trim(), prompt);
      handleClose();
    }
  };

  const handleClose = () => {
    setVideoUrl('');
    setPrompt('');
    setVideoId(null);
    onClose();
  };

  const isValidUrl = videoId !== null;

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
            <Youtube className="h-6 w-6 text-red-500" />
            <h2 className="text-xl font-semibold text-white">YouTube → Notes</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Video URL Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            YouTube Video URL
          </label>
          <div className="relative">
            <input
              type="url"
              value={videoUrl}
              onChange={handleUrlChange}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent pr-10"
            />
            {videoUrl && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                {isValidUrl ? (
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                ) : (
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                )}
              </div>
            )}
          </div>
          {videoUrl && !isValidUrl && (
            <p className="text-red-400 text-sm mt-1">Please enter a valid YouTube URL</p>
          )}
        </div>

        {/* Video Preview */}
        {videoId && (
          <div className="mb-6">
            <div className="relative bg-gray-900 rounded-lg overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/${videoId}`}
                title="YouTube video preview"
                className="w-full h-48"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <div className="absolute top-2 right-2">
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 bg-black/50 hover:bg-black/70 rounded transition-colors"
                >
                  <ExternalLink className="h-4 w-4 text-white" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Prompt Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Prompt (optional)
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="What specific topics or concepts should I focus on from this video?"
            className="w-full h-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Create Note Button */}
        <button
          onClick={handleCreateNote}
          disabled={!isValidUrl}
          className="w-full py-3 px-4 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900"
        >
          Create Notes
        </button>
      </div>
    </div>
  );
};

export default YouTubeNotesModal;