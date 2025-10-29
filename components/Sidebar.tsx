import React from 'react';
import { GenerateIcon } from './icons/GenerateIcon';
import { EditIcon } from './icons/EditIcon';
import { AnalyzeIcon } from './icons/AnalyzeIcon';
import { ExperimentIcon } from './icons/ExperimentIcon';
import { EnhancerIcon } from './icons/EnhancerIcon';
import type { Tab } from '../App';

interface NavProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
}

const navigationItems = [
    { tab: 'generate', label: 'Generate', icon: <GenerateIcon /> },
    { tab: 'edit', label: 'Edit', icon: <EditIcon /> },
    { tab: 'enhancer', label: 'Enhance', icon: <EnhancerIcon /> },
    { tab: 'analyze', label: 'Analyze', icon: <AnalyzeIcon /> },
    { tab: 'experiment', label: 'Experiment', icon: <ExperimentIcon /> },
] as const;


export const Sidebar: React.FC<NavProps> = ({ activeTab, setActiveTab }) => {
    return (
        <aside className="hidden lg:block w-[260px] h-screen sticky top-0">
             <div className="h-full flex flex-col bg-slate-900 border-r border-slate-800">
                <div className="px-6 py-5 border-b border-slate-800">
                    <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-500">
                        Gemini Image Studio
                    </h1>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                    {navigationItems.map(({ tab, label, icon }) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-primary-500 ${
                                activeTab === tab
                                ? 'bg-primary-600/20 text-primary-300'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`}
                        >
                        {icon}
                        <span>{label}</span>
                        </button>
                    ))}
                </nav>
            </div>
        </aside>
    );
};

export const BottomNavBar: React.FC<NavProps> = ({ activeTab, setActiveTab }) => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-slate-900/80 backdrop-blur-lg border-t border-slate-800">
            <div className="flex justify-around items-center h-16">
                {navigationItems.map(({ tab, label, icon }) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors duration-200 focus:outline-none ${
                            activeTab === tab
                            ? 'text-primary-400'
                            : 'text-slate-400 hover:text-white'
                        }`}
                        aria-label={label}
                    >
                        {React.cloneElement(icon, { className: 'h-6 w-6' })}
                        <span className="text-[10px] font-medium tracking-tight">{label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};
