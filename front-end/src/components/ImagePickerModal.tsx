import React, { useState, useRef } from 'react';
import { X, Upload, Camera } from 'lucide-react';

interface ImagePickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreateNote: (image: File | null, prompt: string) => void;
}

const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
    isOpen,
    onClose,
    onCreateNote
}) => {
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [prompt, setPrompt] = useState('');
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCreateNote = () => {
        onCreateNote(selectedImage, prompt);
        handleClose();
    };

    const handleClose = () => {
        setSelectedImage(null);
        setPrompt('');
        setImagePreview(null);
        onClose();
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={handleClose}
            />

            {/* Modal */}
            <div className="relative bg-[#1A1A1A] border border-gray-800 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-white">Create Note from Image</h2>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <X className="h-5 w-5 text-gray-400" />
                    </button>
                </div>

                {/* Image Picker Section */}
                <div className="mb-6">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                    />

                    {imagePreview ? (
                        <div className="relative">
                            <img
                                src={imagePreview}
                                alt="Selected"
                                className="w-full h-48 object-cover rounded-lg border border-gray-700"
                            />
                            <button
                                onClick={() => {
                                    setSelectedImage(null);
                                    setImagePreview(null);
                                }}
                                className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                            >
                                <X className="h-4 w-4 text-white" />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={triggerFileInput}
                            className="w-full h-48 border-2 border-dashed border-gray-600 hover:border-gray-500 rounded-lg flex flex-col items-center justify-center gap-3 transition-colors group"
                        >
                            <div className="p-3 bg-gray-800 group-hover:bg-gray-700 rounded-full transition-colors">
                                <Upload className="h-6 w-6 text-gray-400 group-hover:text-gray-300" />
                            </div>
                            <div className="text-center">
                                <p className="text-gray-300 font-medium">Choose an image</p>
                                <p className="text-gray-500 text-sm">PNG, JPG, GIF up to 10MB</p>
                            </div>
                        </button>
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
                        placeholder="Describe what you want to extract or analyze from this image..."
                        className="w-full h-24 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                    />
                </div>

                {/* Create Note Button */}
                <button
                    onClick={handleCreateNote}
                    disabled={!selectedImage}
                    className="w-full py-3 px-4 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                >
                    Create Note
                </button>
            </div>
        </div>
    );
};

export default ImagePickerModal;