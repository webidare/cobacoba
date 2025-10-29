import React from 'react';

interface HeaderProps {
    title: string;
    description: string;
}

export const Header: React.FC<HeaderProps> = ({ title, description }) => {
    return (
        <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-white tracking-tight">{title}</h1>
            <p className="mt-2 text-slate-400 max-w-2xl">{description}</p>
        </div>
    );
};
