import React, { useState, useCallback, useRef } from 'react';
import { ImageFile } from '../../types';

interface FileUploadProps {
  onFilesSelect: (files: ImageFile[]) => void;
  multiple?: boolean;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]); 
        };
        reader.onerror = error => reject(error);
    });
};

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelect, multiple = false }) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const [previewImages, setPreviewImages] = useState<ImageFile[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFiles = useCallback(async (files: FileList) => {
        if (!files || files.length === 0) {
            onFilesSelect([]);
            setPreviewImages([]);
            return;
        }
        
        try {
            const fileList = multiple ? Array.from(files) : [files[0]];
            const filePromises = fileList.map(async (file) => {
                if (file.type.startsWith('image/')) {
                    const base64 = await fileToBase64(file);
                    return { base64, mimeType: file.type, name: file.name };
                }
                return null;
            });

            const imageFiles = (await Promise.all(filePromises)).filter((f): f is ImageFile => f !== null);
            
            onFilesSelect(imageFiles);
            setPreviewImages(imageFiles);
        } catch (error) {
            console.error("Error converting files to base64:", error);
            onFilesSelect([]);
            setPreviewImages([]);
        }
    }, [onFilesSelect, multiple]);
    
    const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const onDragLeave = useCallback(() => {
        setIsDragOver(false);
    }, []);

    const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            handleFiles(files);
        }
    }, [handleFiles]);

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFiles(files);
        }
    };

    const onButtonClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div
            onClick={onButtonClick}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-colors duration-200 bg-slate-900 ${isDragOver ? 'border-primary-500' : 'border-slate-800 hover:border-primary-600'}`}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={onFileChange}
                accept="image/*"
                className="hidden"
                multiple={multiple}
            />
            
            {previewImages.length > 0 ? (
                 <div className="w-full text-center">
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                        {previewImages.map((image, index) => (
                             <div key={`${image.name}-${index}`} className="relative group aspect-square">
                                <img
                                    src={`data:${image.mimeType};base64,${image.base64}`}
                                    alt={`Preview of ${image.name}`}
                                    className="w-full h-full object-cover rounded-md"
                                />
                             </div>
                        ))}
                    </div>
                    <p className="text-sm text-primary-400 mt-4 font-semibold">Click or drop to change selection</p>
                </div>
            ) : (
                <div className="text-center text-slate-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mx-auto text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    <p className="font-semibold text-slate-300">
                        <span className="text-primary-400">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-slate-500 mt-1">PNG, JPG, GIF up to 10MB</p>
                </div>
            )}
        </div>
    );
};
