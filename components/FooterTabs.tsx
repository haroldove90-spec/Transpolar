import React from 'react';
import type { ActiveTab } from '../types';

interface FooterTabsProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

const tabs: { id: ActiveTab; label: string }[] = [
  { id: 'FORMATO', label: 'Formato' },
  { id: 'BASE DE DATOS', label: 'Base de Datos' },
  { id: 'EVALUACION_SEMESTRE_1', label: 'Análisis de Gastos' },
];

const FooterTabs: React.FC<FooterTabsProps> = ({ activeTab, setActiveTab }) => {
  return (
    <footer className="bg-[#0D2A4C] flex justify-center print:hidden">
      <nav className="flex flex-wrap justify-center">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-3 px-6 text-sm font-medium transition duration-300 ease-in-out border-b-4
              ${activeTab === tab.id
                ? 'text-white border-blue-500'
                : 'text-slate-300 border-transparent hover:text-white hover:bg-slate-700'
              }`}
          >
            {tab.label.toUpperCase()}
          </button>
        ))}
      </nav>
    </footer>
  );
};

export default FooterTabs;