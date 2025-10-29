import React, { useState } from 'react';
import { editImage } from '../services/geminiService';
import { ImageFile } from '../types';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { FileUpload } from './ui/FileUpload';
import { DownloadIcon } from './icons/DownloadIcon';
import { Header } from './Header';

interface ImageHistoryState {
    original: ImageFile;
    history: string[]; 
    activeVersionIndex: number;
}

const ImageResult: React.FC<{ 
    imageState: ImageHistoryState;
    onRevert: (versionIndex: number) => void;
}> = ({ imageState, onRevert }) => {
    const { original, history, activeVersionIndex } = imageState;
    const [isHovered, setIsHovered] = useState(false);
    
    const originalSrc = `data:${original.mimeType};base64,${original.base64}`;
    const displayHistory = [originalSrc, ...history];
    const activeDisplayIndex = activeVersionIndex + 1;
    const activeImageSrc = displayHistory[activeDisplayIndex];
    const isShowingOriginalOnHover = isHovered && activeDisplayIndex !== 0;

    return (
        <div className="space-y-4 p-4 bg-slate-900 rounded-2xl border border-slate-800">
            <div 
                className="relative rounded-lg overflow-hidden border border-slate-700 group aspect-square"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                aria-label={`Hover to see original for ${original.name}`}
            >
                <img 
                    src={isShowingOriginalOnHover ? originalSrc : activeImageSrc} 
                    alt={isShowingOriginalOnHover ? `Original ${original.name}` : `Edited ${original.name}`}
                    className="w-full h-full object-cover transition-all duration-300" 
                />
                <div className="absolute top-2 left-2 bg-slate-950/80 text-white text-xs px-2 py-1 rounded-full pointer-events-none">
                    {isShowingOriginalOnHover ? 'Original' : activeDisplayIndex === 0 ? 'Original' : `Version ${activeDisplayIndex}`}
                </div>
                 <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <p className="text-white text-sm font-semibold truncate">{original.name}</p>
                </div>
            </div>

            {displayHistory.length > 1 && (
                <div>
                    <p className="text-xs font-medium text-slate-400 mb-2">History:</p>
                    <div className="flex flex-wrap gap-2">
                        {displayHistory.map((src, index) => (
                            <button
                                key={index}
                                onClick={() => onRevert(index - 1)}
                                className={`w-12 h-12 rounded-md overflow-hidden focus:outline-none ring-2 ring-offset-2 ring-offset-slate-900 transition-all ${activeDisplayIndex === index ? 'ring-primary-500' : 'ring-transparent hover:ring-slate-500'}`}
                                aria-label={index === 0 ? 'Revert to Original' : `Revert to Version ${index}`}
                            >
                                <img src={src} alt={index === 0 ? 'Original' : `Version ${index}`} className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
            
            <a 
                href={activeImageSrc}
                download={`gemini-edited-v${activeDisplayIndex}-${original.name}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg text-white bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-primary-500 transition-colors"
            >
                <DownloadIcon />
                Download {activeDisplayIndex === 0 ? 'Original' : `Version ${activeDisplayIndex}`}
            </a>
        </div>
    )
}

export const ImageEditor: React.FC = () => {
    const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
    const [prompt, setPrompt] = useState<string>('Add a retro, vintage film filter.');
    const [editedImageStates, setEditedImageStates] = useState<ImageHistoryState[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (files: ImageFile[]) => {
        setImageFiles(files);
        setEditedImageStates(null);
        setError(null);
    };

    const handleRevert = (imageIndex: number, versionIndex: number) => {
        setEditedImageStates(prevStates => {
            if (!prevStates) return null;
            const newStates = [...prevStates];
            newStates[imageIndex] = {
                ...newStates[imageIndex],
                activeVersionIndex: versionIndex,
            };
            return newStates;
        });
    };

    const handleEdit = async () => {
        if (imageFiles.length === 0) {
            setError('Please upload at least one image.'); return;
        }
        if (!prompt) {
            setError('Please enter an editing instruction.'); return;
        }
        setIsLoading(true);
        setError(null);
        
        const currentStates = editedImageStates || imageFiles.map(file => ({
            original: file,
            history: [],
            activeVersionIndex: -1
        }));

        try {
            const results = await Promise.all(currentStates.map(state => {
                const sourceBase64 = state.activeVersionIndex === -1 
                    ? state.original.base64 
                    : state.history[state.activeVersionIndex].split(',')[1];
                
                const sourceForEdit: ImageFile = {
                    base64: sourceBase64,
                    mimeType: state.original.mimeType,
                    name: state.original.name,
                };
                return editImage(sourceForEdit, prompt);
            }));
            
            const newStates = currentStates.map((state, index) => {
                const newHistoryEntry = `data:image/png;base64,${results[index]}`;
                const newHistory = state.history.slice(0, state.activeVersionIndex + 1);
                newHistory.push(newHistoryEntry);
                return {
                    ...state,
                    history: newHistory,
                    activeVersionIndex: newHistory.length - 1,
                };
            });
            setEditedImageStates(newStates);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
            <Header
                title="Image Editor"
                description="Upload images, describe the changes you want, and let Gemini apply the edits. You can track versions and revert to previous states."
            />
            
            <FileUpload onFilesSelect={handleFileChange} multiple={true} />

            {imageFiles.length > 0 && (
                <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-4">
                    <div>
                        <label htmlFor="edit-prompt" className="block text-sm font-medium text-slate-300 mb-2">
                            Editing Instructions
                        </label>
                        <textarea
                            id="edit-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., Remove the background"
                            className="w-full h-24 p-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                            rows={3}
                        />
                    </div>
                    <Button onClick={handleEdit} disabled={isLoading} className="w-full">
                        {isLoading ? <><Spinner /> Applying Edits...</> : `Apply Edits to ${imageFiles.length} Image(s)`}
                    </Button>
                </div>
            )}
            
            {error && <div className="p-3 bg-red-900/30 text-red-300 border border-red-700 rounded-lg">{error}</div>}
            
            {isLoading && (
                 <div className="w-full bg-slate-900 rounded-2xl p-8 flex flex-col items-center justify-center border border-slate-800">
                    <Spinner />
                    <p className="mt-4 text-slate-300">Your images are being edited...</p>
                </div>
            )}

            {editedImageStates && !isLoading && (
                 <div className="animate-fade-in space-y-6">
                    <h3 className="text-xl font-semibold text-white">Edited Results</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {editedImageStates.map((imageState, index) => (
                             <ImageResult 
                                key={`${imageState.original.name}-${index}`}
                                imageState={imageState} 
                                onRevert={(versionIndex) => handleRevert(index, versionIndex)} 
                             />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
