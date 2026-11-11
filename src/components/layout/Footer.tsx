import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Cpu, Cloud, Shield, HeartHandshake, FileCode2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-forest-950/95 border-t border-forest-900/80 text-slate-400 text-xs py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand & Mission */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-agri-500 to-agri-700 flex items-center justify-center">
                <Sprout className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-base text-white">
                AgriShield<span className="text-agri-400">.AI</span>
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-agri-500/20 text-agri-300 border border-agri-500/30">
                Capstone Project
              </span>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed max-w-lg">
              A Hybrid Edge–Cloud Smart Farming Application for real-time crop disease detection 
              and precision-spraying recommendations. Integrates lightweight MobileNetV2 CNN inference on 
              Raspberry Pi / Jetson edge devices with AWS cloud storage, variable-rate prescription algorithms, 
              and an interactive agronomist dashboard.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2 py-1 rounded bg-forest-900 border border-forest-700 text-[11px] text-emerald-300">
                MobileNetV2 INT8
              </span>
              <span className="px-2 py-1 rounded bg-forest-900 border border-forest-700 text-[11px] text-emerald-300">
                OpenCV CLAHE & ExG
              </span>
              <span className="px-2 py-1 rounded bg-forest-900 border border-forest-700 text-[11px] text-emerald-300">
                Jetson / RPi 4 Edge
              </span>
              <span className="px-2 py-1 rounded bg-forest-900 border border-forest-700 text-[11px] text-emerald-300">
                AWS S3 & DynamoDB
              </span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">
              Application Modules
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/dashboard" className="hover:text-agri-300 transition-colors">
                  Farmer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/detect" className="hover:text-agri-300 transition-colors">
                  AI Leaf Analysis
                </Link>
              </li>
              <li>
                <Link to="/diseases" className="hover:text-agri-300 transition-colors">
                  Crop Disease Library
                </Link>
              </li>
              <li>
                <Link to="/spray-recommendations" className="hover:text-agri-300 transition-colors">
                  Precision Spraying (VRS)
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-agri-300 transition-colors">
                  Model & Field Analytics
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Technical & Hardware */}
          <div>
            <h4 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">
              System Architecture
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/edge-cloud" className="hover:text-agri-300 transition-colors">
                  Edge Hardware Telemetry
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-agri-300 transition-colors">
                  Persistent Scan Archive
                </Link>
              </li>
              <li>
                <Link to="/methodology" className="hover:text-agri-300 transition-colors">
                  Methodology & Defense
                </Link>
              </li>
              <li>
                <a 
                  href="http://127.0.0.1:8000/docs" 
                  target="_blank" 
                  rel="noreferrer"
                  className="hover:text-agri-300 transition-colors inline-flex items-center gap-1 text-agri-400"
                >
                  <FileCode2 className="w-3 h-3" />
                  FastAPI OpenAPI Docs
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-forest-900/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 AgriShield AI. Capstone Project in Hybrid Edge-Cloud Agricultural AI.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Edge Core Online
            </span>
            <span>•</span>
            <span className="text-slate-400">MobileNetV2 Quantized v2.4</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
