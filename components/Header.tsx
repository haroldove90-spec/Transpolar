import React from 'react';
import TranspolarLogo from './icons/TranspolarLogo';

interface HeaderProps {
  onNewOrder: () => void;
  onPdf: () => void;
  onSaveTrigger: () => void;
  isViewMode: boolean;
}

const Header: React.FC<HeaderProps> = ({ onNewOrder, onPdf, onSaveTrigger, isViewMode }) => {
  return (
    <header className="bg-[#0D2A4C] p-4 flex flex-col md:flex-row items-center justify-between text-white print:hidden">
      <div className="flex items-center space-x-4 mb-4 md:mb-0">
        <TranspolarLogo />
        <div>
          <h1 className="text-xl font-bold tracking-wider">TRANSPOLAR</h1>
          <p className="text-xs text-slate-300">TRANSPORTES LÁRRAGA S.A. DE C.V.</p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <button onClick={onNewOrder} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
          NUEVA O/C
        </button>
        <button onClick={onPdf} className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
          PDF
        </button>
        <button 
          onClick={onSaveTrigger} 
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 disabled:bg-slate-500 disabled:cursor-not-allowed"
          disabled={isViewMode}
        >
          GUARDAR
        </button>
      </div>
    </header>
  );
};

export default Header;