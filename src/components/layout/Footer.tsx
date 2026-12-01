import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#e4e7e2] bg-white text-slate-500 text-xs py-4 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© {new Date().getFullYear()} AgriShield Crop Health Platform</p>
        <div className="flex items-center gap-4">
          <Link to="/diseases" className="hover:text-slate-800 transition-colors">
            Crop Disease Guide
          </Link>
          <Link to="/spray-recommendations" className="hover:text-slate-800 transition-colors">
            Spray Calculator
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
