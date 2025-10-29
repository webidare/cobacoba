import React, { useState } from 'react';
import { ImageGenerator } from './components/ImageGenerator';
import { ImageEditor } from './components/ImageEditor';
import { ImageAnalyzer } from './components/ImageAnalyzer';
import { ImageExperiment } from './components/ImageExperiment';
import { ImageEnhancer } from './components/ImageEnhancer';
import { Sidebar, BottomNavBar } from './components/Sidebar';

export type Tab = 'generate' | 'edit' | 'enhancer' | 'analyze' | 'experiment';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('generate');

  const renderContent = () => {
    switch (activeTab) {
      case 'generate':
        return <ImageGenerator />;
      case 'edit':
        return <ImageEditor />;
      case 'analyze':
        return <ImageAnalyzer />;
      case 'experiment':
        return <ImageExperiment />;
      case 'enhancer':
        return <ImageEnhancer />;
      default:
        return <ImageGenerator />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 font-sans">
      <div className="flex">
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
        />
        <main className="flex-1 min-w-0">
            {renderContent()}
        </main>
      </div>
      <BottomNavBar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />
    </div>
  );
};

export default App;
