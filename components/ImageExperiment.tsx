import React, { useState } from 'react';
import { runImageExperiment } from '../services/geminiService';
import { ImageFile } from '../types';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { ImageDisplay } from './ui/ImageDisplay';
import { ImageUploader } from './ui/ImageUploader';
import { Header } from './Header';

export const ImageExperiment: React.FC = () => {
    const [subjectFile, setSubjectFile] = useState<ImageFile | null>(null);
    const [sceneFile, setSceneFile] = useState<ImageFile | null>(null);
    const [styleFile, setStyleFile] = useState<ImageFile | null>(null);
    const [prompt, setPrompt] = useState<string>('Ensure the subject is well-integrated into the scene.');
    const [experimentalImage, setExperimentalImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleRunExperiment = async () => {
        if (!subjectFile || !sceneFile || !styleFile) {
            setError('Please upload a subject, a scene, and a style image.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setExperimentalImage(null);

        try {
            const imageBase64 = await runImageExperiment(subjectFile, sceneFile, styleFile, prompt);
            setExperimentalImage(`data:image/png;base64,${imageBase64}`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const allFilesUploaded = subjectFile && sceneFile && styleFile;

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
            <Header
                title="Image Composition"
                description="Combine a subject, a scene, and a style to generate a unique artistic creation."
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ImageUploader 
                    label="Subject"
                    description="The main person or object."
                    imageFile={subjectFile}
                    onFileSelect={setSubjectFile}
                />
                <ImageUploader 
                    label="Scene"
                    description="The background or environment."
                    imageFile={sceneFile}
                    onFileSelect={setSceneFile}
                />
                <ImageUploader 
                    label="Style"
                    description="The artistic look and feel."
                    imageFile={styleFile}
                    onFileSelect={setStyleFile}
                />
            </div>
            
            {allFilesUploaded && (
                <div className="space-y-6 p-6 bg-slate-900 rounded-2xl border border-slate-800 animate-fade-in">
                    <div>
                        <label htmlFor="experiment-prompt" className="block text-sm font-medium text-slate-300 mb-2">
                            Additional Instructions (Optional)
                        </label>
                        <textarea
                            id="experiment-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., Make the subject transparent, change the time of day..."
                            className="w-full h-24 p-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                            rows={3}
                        />
                    </div>
                    <Button onClick={handleRunExperiment} disabled={isLoading || !allFilesUploaded} className="w-full sm:w-auto">
                        {isLoading ? <><Spinner /> Generating...</> : 'Run Experiment'}
                    </Button>
                </div>
            )}
            
            {error && <div className="p-3 bg-red-900/30 text-red-300 border border-red-700 rounded-lg">{error}</div>}
            
            <ImageDisplay 
                isLoading={isLoading} 
                imageSrc={experimentalImage} 
                altText="Experimental composite image" 
                loadingText="Your experimental image is being generated..." 
                title="Experimental Result"
                downloadFileName={`gemini-experiment-${Date.now()}.png`}
            />
        </div>
    );
};
