import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import { AspectRatio } from '../types';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { DownloadIcon } from './icons/DownloadIcon';
import { Header } from './Header';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('A photorealistic image of a futuristic city on a distant planet, with flying vehicles and towering neon skyscrapers.');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [numberOfImages, setNumberOfImages] = useState<number>(1);
  const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState<string>('');
  const [refinementPrompt, setRefinementPrompt] = useState<string>('');
  const [isRefining, setIsRefining] = useState<boolean>(false);

  const aspectRatios: AspectRatio[] = ['1:1', '16:9', '9:16', '4:3', '3:4'];
  const imageCounts = [1, 2, 3, 4];

  const handleGenerate = async () => {
    if (!prompt) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImages(null);
    setLastPrompt(prompt);

    try {
      const imagesBase64 = await generateImage(prompt, aspectRatio, numberOfImages);
      setGeneratedImages(imagesBase64.map(base64 => `data:image/png;base64,${base64}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRefine = async () => {
    if (!refinementPrompt || !lastPrompt) return;
    
    setIsRefining(true);
    setError(null);

    const newPrompt = `${lastPrompt}, ${refinementPrompt}`;

    try {
      const imageBase64 = await generateImage(newPrompt, aspectRatio, 1);
      setGeneratedImages([`data:image/png;base64,${imageBase64[0]}`]);
      setPrompt(newPrompt);
      setLastPrompt(newPrompt);
      setRefinementPrompt('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
      <Header 
        title="Image Generation"
        description="Create stunning visuals from a text description using Imagen, Google's advanced text-to-image model."
      />

      <div className="space-y-6 p-6 bg-slate-900 rounded-2xl border border-slate-800">
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-slate-300 mb-2">
            Prompt
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A majestic lion wearing a crown in a lush jungle"
            className="w-full h-24 p-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Aspect Ratio</label>
                <div className="flex flex-wrap gap-2 p-1 bg-slate-800 rounded-lg">
                    {aspectRatios.map((ar) => (
                        <button
                            key={ar}
                            onClick={() => setAspectRatio(ar)}
                            className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-primary-500 ${aspectRatio === ar ? 'bg-primary-600 text-white font-semibold' : 'hover:bg-slate-700'}`}
                        >
                            {ar}
                        </button>
                    ))}
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Number of Images</label>
                <div className="flex flex-wrap gap-2 p-1 bg-slate-800 rounded-lg">
                    {imageCounts.map((count) => (
                        <button
                            key={count}
                            onClick={() => setNumberOfImages(count)}
                            className={`flex-1 px-3 py-1.5 text-sm rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-primary-500 ${numberOfImages === count ? 'bg-primary-600 text-white font-semibold' : 'hover:bg-slate-700'}`}
                        >
                            {count}
                        </button>
                    ))}
                </div>
            </div>
        </div>
         <Button onClick={handleGenerate} disabled={isLoading || isRefining} className="w-full sm:w-auto">
            {isLoading ? <><Spinner /> Generating...</> : 'Generate Image(s)'}
        </Button>
      </div>
      
      {error && <div className="p-3 bg-red-900/30 text-red-300 border border-red-700 rounded-lg">{error}</div>}
      
      {isLoading && (
        <div className="w-full bg-slate-900 rounded-2xl p-8 flex flex-col items-center justify-center border border-slate-800 aspect-video">
          <Spinner />
          <p className="mt-4 text-slate-300">Your image(s) are being generated...</p>
        </div>
      )}

      {generatedImages && !isLoading && (
        <div className="animate-fade-in space-y-6">
          <h3 className="text-xl font-semibold text-white">Generated Images</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {generatedImages.map((src, index) => (
              <div key={index} className="space-y-3 group relative">
                <img src={src} alt={`Generated image ${index + 1}`} className="w-full h-auto object-contain bg-slate-950 rounded-lg shadow-xl border border-slate-800" />
                <a 
                  href={src}
                  download={`gemini-generate-${index}-${Date.now()}.png`}
                  className="absolute top-3 right-3 flex items-center justify-center gap-2 p-2.5 text-sm font-semibold rounded-full text-white bg-slate-800/50 backdrop-blur-sm hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-primary-500 transition-all opacity-0 group-hover:opacity-100"
                  aria-label="Download image"
                >
                  <DownloadIcon />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {generatedImages && generatedImages.length === 1 && !isLoading && (
        <div className="mt-6 p-6 bg-slate-900 border border-slate-800 rounded-2xl animate-fade-in">
          <h4 className="text-lg font-semibold mb-2 text-white">Refine Result</h4>
          <p className="text-sm text-slate-400 mb-3">Provide additional instructions to improve the image.</p>
          <div className="flex flex-col md:flex-row gap-3">
            <textarea
              value={refinementPrompt}
              onChange={(e) => setRefinementPrompt(e.target.value)}
              placeholder="e.g., Add a moon in the sky..."
              className="flex-grow p-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              rows={2}
              disabled={isRefining}
            />
            <Button onClick={handleRefine} disabled={isRefining || !refinementPrompt} className="py-2.5">
              {isRefining ? <><Spinner /> Refining...</> : 'Refine'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
