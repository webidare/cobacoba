import React, { useState } from 'react';
import { analyzeImage } from '../services/geminiService';
import { ImageFile } from '../types';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { FileUpload } from './ui/FileUpload';
import { Header } from './Header';

export const ImageAnalyzer: React.FC = () => {
    const [imageFile, setImageFile] = useState<ImageFile | null>(null);
    const [prompt, setPrompt] = useState<string>('Describe this image in detail. What are the key objects, what is happening, and what might be the context?');
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (files: ImageFile[]) => {
        const file = files[0] || null;
        setImageFile(file);
        setAnalysis(null);
        setError(null);
    };

    const handleAnalyze = async () => {
        if (!imageFile) {
            setError('Please upload an image first.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysis(null);

        try {
            const result = await analyzeImage(imageFile, prompt);
            setAnalysis(result);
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
                title="Image Analyzer"
                description="Get a detailed text description and analysis of any image. Ask specific questions or get a general overview."
            />

            <FileUpload onFilesSelect={handleFileChange} />
            
            {imageFile && (
                <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-6">
                     <div>
                        <label htmlFor="analyze-prompt" className="block text-sm font-medium text-slate-300 mb-2">
                            Analysis Prompt (Optional)
                        </label>
                        <textarea
                            id="analyze-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., What is the breed of this dog?"
                            className="w-full h-24 p-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                            rows={3}
                        />
                    </div>
                    <Button onClick={handleAnalyze} disabled={isLoading} className="w-full sm:w-auto">
                        {isLoading ? <><Spinner /> Analyzing...</> : 'Analyze Image'}
                    </Button>
                </div>
            )}
            
            {error && <div className="p-3 bg-red-900/30 text-red-300 border border-red-700 rounded-lg">{error}</div>}
            
            {isLoading && (
                <div className="flex justify-center items-center p-8 bg-slate-900 rounded-2xl border border-slate-800">
                    <Spinner />
                    <p className="ml-3 text-slate-300">Analyzing image...</p>
                </div>
            )}

            {analysis && (
                <div className="animate-fade-in space-y-4">
                    <h3 className="text-xl font-semibold text-white">Analysis Result</h3>
                    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl prose prose-invert max-w-none text-slate-300 leading-relaxed">
                        <p>{analysis.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}</p>
                    </div>
                </div>
            )}
        </div>
    );
};
