import React, { useState } from 'react';
import { editImage } from '../services/geminiService';
import { ImageFile } from '../types';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { FileUpload } from './ui/FileUpload';
import { DownloadIcon } from './icons/DownloadIcon';
import { Header } from './Header';

const enhancementOptions = [
    { id: 'intenseSkinTexture', label: 'Intense Skin Texture & Sheen', description: 'Adds hyper-realistic, glistening texture to skin for a dramatic, high-definition look.' },
    { id: 'facialFeatures', label: 'Facial Feature Enhancement', description: 'Subtly enhances facial features like eyes and lips with precision for a natural look.' },
    { id: 'skinTexture', label: 'Realistic Skin Texture', description: 'Creates realistic skin textures while preserving natural appearances.' },
    { id: 'photoRealisticTexture', label: 'Photo-Realistic Textures', description: 'Transforms artificial-looking textures into natural, photo-realistic ones.' },
    { id: 'lightAndShadows', label: 'Improve Lighting & Shadows', description: 'Enhances light scattering and creates more natural shadows for better depth.' },
    { id: 'detailAndResolution', label: 'Enhance Details & Resolution', description: 'Improves resolution while preserving fine details and characteristics.' },
];

type Enhancements = Record<string, boolean>;

const ImageResult: React.FC<{ original: ImageFile, enhanced: string }> = ({ original, enhanced }) => {
    const [isHovered, setIsHovered] = useState(false);
    const originalSrc = `data:${original.mimeType};base64,${original.base64}`;

    return (
        <div className="space-y-3 animate-fade-in">
            <div 
                className="relative rounded-lg overflow-hidden border border-slate-700 group aspect-square"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                aria-label={`Hover to see original for ${original.name}`}
            >
                <img src={isHovered ? originalSrc : enhanced} alt={isHovered ? `Original for ${original.name}` : `Enhanced ${original.name}`} className="w-full h-full object-cover transition-all duration-300" />
                <div className="absolute top-2 left-2 bg-slate-950/80 text-white text-xs px-2 py-1 rounded-full pointer-events-none transition-opacity duration-200">
                    {isHovered ? 'Original' : 'Enhanced'}
                </div>
                 <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <p className="text-white text-sm font-semibold truncate">{original.name}</p>
                </div>
            </div>
            <a 
                href={enhanced}
                download={`gemini-enhanced-${original.name}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg text-white bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-primary-500 transition-colors"
            >
                <DownloadIcon />
                Download
            </a>
        </div>
    )
}

export const ImageEnhancer: React.FC = () => {
    const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
    const [enhancements, setEnhancements] = useState<Enhancements>({
        intenseSkinTexture: false, facialFeatures: true, skinTexture: true,
        detailAndResolution: true, lightAndShadows: false, photoRealisticTexture: false,
    });
    const [enhancedImages, setEnhancedImages] = useState<{ original: ImageFile, enhanced: string }[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (files: ImageFile[]) => { setImageFiles(files); setEnhancedImages(null); setError(null); };
    const handleEnhancementChange = (id: string) => { setEnhancements(prev => ({ ...prev, [id]: !prev[id] })); };

    const buildPrompt = (): string => {
        const promptMap: Record<string, string> = {
            intenseSkinTexture: "Render skin with hyper-realistic, intense texture. Emphasize pores and fine lines. Add a glistening, dewy sheen for a dramatic, high-definition studio portrait effect.",
            facialFeatures: "Identify and enhance facial features with precision, ensuring a natural and realistic look.",
            skinTexture: "Create realistic skin textures, preserving natural variations and avoiding an overly smooth or artificial appearance.",
            photoRealisticTexture: "Incorporate photo-realistic textures throughout the image, especially on surfaces that look artificial.",
            lightAndShadows: "Improve the light scattering and add natural-looking shadows to enhance depth and realism.",
            detailAndResolution: "Enhance the overall resolution and preserve fine details, avoiding any blurriness or loss of character."
        };
        const selectedPrompts = Object.keys(enhancements).filter(key => enhancements[key]).map(key => promptMap[key]);
        if (selectedPrompts.length === 0) return "Subtly enhance the overall quality, vibrancy, and sharpness of this photograph. Make it look like it was taken by a professional photographer.";
        return `Subtly enhance the quality of this photograph. Please apply the following specific improvements: ${selectedPrompts.join(' ')} The final result should look like a high-quality, professional photograph.`;
    };

    const handleEnhance = async () => {
        if (imageFiles.length === 0) { setError('Please upload at least one image.'); return; }
        setIsLoading(true); setError(null); setEnhancedImages(null);
        const prompt = buildPrompt();
        try {
            const results = await Promise.all(imageFiles.map(file => editImage(file, prompt)));
            setEnhancedImages(imageFiles.map((file, index) => ({ original: file, enhanced: `data:image/png;base64,${results[index]}` })));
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
                title="Image Enhancer"
                description="Automatically improve the quality of your photos. Select from a range of AI enhancements for a professional touch."
            />
            
            <FileUpload onFilesSelect={handleFileChange} multiple={true} />

            {imageFiles.length > 0 && (
                <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-6">
                    <div>
                        <label className="block text-base font-medium text-slate-300 mb-3">Enhancement Options</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {enhancementOptions.map(({ id, label, description }) => (
                                <label key={id} htmlFor={id} className="flex items-start p-4 bg-slate-800/70 rounded-xl border border-slate-700 hover:border-primary-600 has-[:checked]:border-primary-600 has-[:checked]:bg-primary-950/30 cursor-pointer transition-all">
                                    <input id={id} type="checkbox" checked={enhancements[id]} onChange={() => handleEnhancementChange(id)} className="hidden" />
                                    <div className="flex-shrink-0 h-5 w-5 mt-0.5 rounded-md border-2 flex items-center justify-center transition-all border-slate-500 bg-slate-700 checked:bg-primary-600 checked:border-primary-500">
                                       {enhancements[id] && <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                    </div>
                                    <div className="ml-3 text-sm">
                                        <span className="font-medium text-white">{label}</span>
                                        <p className="text-slate-400 mt-1 text-xs">{description}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                    <Button onClick={handleEnhance} disabled={isLoading} className="w-full">
                        {isLoading ? <><Spinner /> Enhancing...</> : `Enhance ${imageFiles.length} Image(s)`}
                    </Button>
                </div>
            )}
            
            {error && <div className="p-3 bg-red-900/30 text-red-300 border border-red-700 rounded-lg">{error}</div>}
            
            {isLoading && (
                 <div className="w-full bg-slate-900 rounded-2xl p-8 flex flex-col items-center justify-center border border-slate-800">
                    <Spinner />
                    <p className="mt-4 text-slate-300">Your images are being enhanced...</p>
                </div>
            )}

            {enhancedImages && !isLoading && (
                 <div className="animate-fade-in space-y-6">
                    <h3 className="text-xl font-semibold text-white">Enhanced Results</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {enhancedImages.map(({ original, enhanced }, index) => (
                            <ImageResult key={index} original={original} enhanced={enhanced} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
