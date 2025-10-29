import React from 'react';
import { Spinner } from './Spinner';
import { DownloadIcon } from '../icons/DownloadIcon';

interface ImageDisplayProps {
  isLoading: boolean;
  imageSrc: string | null;
  altText: string;
  loadingText: string;
  title?: string;
  downloadFileName?: string;
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({
  isLoading,
  imageSrc,
  altText,
  loadingText,
  title,
  downloadFileName = 'gemini-image.png'
}) => {
  if (isLoading) {
    return (
      <div className="w-full bg-slate-900 rounded-2xl p-8 flex flex-col items-center justify-center border border-slate-800 aspect-video">
        <Spinner />
        <p className="mt-4 text-slate-300">{loadingText}</p>
      </div>
    );
  }

  if (imageSrc) {
    return (
      <div className="animate-fade-in space-y-4">
        {title && <h3 className="text-xl font-semibold text-white">{title}</h3>}
        <div className="relative group overflow-hidden rounded-lg shadow-xl border border-slate-800">
          <img src={imageSrc} alt={altText} className="w-full h-auto object-contain bg-slate-950" />
          <a 
            href={imageSrc}
            download={downloadFileName}
            className="absolute top-3 right-3 flex items-center justify-center gap-2 p-2.5 text-sm font-semibold rounded-full text-white bg-slate-800/50 backdrop-blur-sm hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-primary-500 transition-all opacity-0 group-hover:opacity-100"
            aria-label="Download image"
          >
            <DownloadIcon />
          </a>
        </div>
      </div>
    );
  }

  return null;
};
