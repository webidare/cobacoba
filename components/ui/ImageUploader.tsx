import React, { useCallback, useRef } from 'react';
import { ImageFile } from '../../types';

interface ImageUploaderProps {
  label: string;
  description: string;
  imageFile: ImageFile | null;
  onFileSelect: (file: ImageFile | null) => void;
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

export const ImageUploader: React.FC<ImageUploaderProps> = ({ label, description, imageFile, onFileSelect }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback(async (file: File) => {
        if (file && file.type.startsWith('image/')) {
            try {
                const base64 = await fileToBase64(file);
                onFileSelect({ base64, mimeType: file.type, name: file.name });
            } catch (error) {
                console.error("Error converting file to base64:", error);
                onFileSelect(null);
            }
        }
    }, [onFileSelect]);
    
    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    };

    const onButtonClick = () => { fileInputRef.current?.click(); };

    const onClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        onFileSelect(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <div className="flex flex-col p-4 bg-slate-900 rounded-2xl border border-slate-800">
            <div className="text-center">
                <h3 className="text-lg font-semibold text-primary-400 mb-1">{label}</h3>
                <p className="text-sm text-slate-400 mb-3 h-10">{description}</p>
            </div>
            <div
                onClick={onButtonClick}
                className="relative w-full flex-grow aspect-square bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary-600 hover:bg-slate-800 transition-colors"
            >
                <input type="file" ref={fileInputRef} onChange={onFileChange} accept="image/*" className="hidden" />
                {imageFile ? (
                    <>
                        <img src={`data:${imageFile.mimeType};base64,${imageFile.base64}`} alt={label} className="w-full h-full object-cover rounded-md" />
                        <button onClick={onClear} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 hover:bg-black/80 transition-colors" aria-label={`Clear ${label} image`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </>
                ) : (
                    <div className="text-center text-slate-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                        <p className="text-sm font-semibold">Click to upload</p>
                    </div>
                )}
            </div>
        </div>
    );
};
