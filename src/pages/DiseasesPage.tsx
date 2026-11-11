import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Info,
  Bug,
  Sprout,
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { api } from '../services/api';
import type { DiseaseKnowledge } from '../types';

export const DiseasesPage: React.FC = () => {
  const [diseases, setDiseases] = useState<DiseaseKnowledge[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>('All');
  const [selectedPathogen, setSelectedPathogen] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedId, setExpandedId] = useState<string | null>('tomato_early_blight');

  useEffect(() => {
    const fetchDiseases = async () => {
      try {
        setLoading(true);
        const data = await api.getDiseases();
        setDiseases(data);
      } catch (err) {
        console.error('Failed to load diseases:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDiseases();
  }, []);

  const crops = ['All', 'Tomato', 'Potato', 'Pepper Bell', 'Corn'];
  const pathogens = ['All', 'Fungal', 'Bacterial', 'Oomycete / Fungal-like', 'Healthy'];

  const filteredDiseases = diseases.filter((d) => {
    const matchCrop = selectedCrop === 'All' || d.crop.toLowerCase().includes(selectedCrop.toLowerCase());
    const matchPathogen = selectedPathogen === 'All' || d.pathogen_type.toLowerCase().includes(selectedPathogen.toLowerCase());
    const matchSearch =
      searchQuery === '' ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.symptoms.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.chemical_control.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCrop && matchPathogen && matchSearch;
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-forest-800/80">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Crop Disease & Botanical Knowledge Base
          </h1>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-agri-500/20 text-agri-300 border border-agri-500/30">
            Agronomy Reference
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Detailed symptoms, causal pathogens, preventive cultural practices, and chemical management guidelines.
        </p>
      </div>

      {/* Phytopathological Disclaimer Box */}
      <div className="p-4 rounded-2xl bg-forest-900/40 border border-agri-500/30 flex items-start gap-3.5 text-xs text-slate-300">
        <Info className="w-5 h-5 text-agri-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="text-white block font-semibold">
            Important Agricultural Screening Disclaimer
          </strong>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            AI computer vision inference provides assistive screening and early foliar lesion detection. 
            It is not a replacement for microscopic laboratory culture diagnostics or localized agronomic extension consultation. 
            Before applying regulated chemical fungicides, confirm symptom progression and observe recommended pre-harvest withholding intervals (PHI).
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl agri-card flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symptoms, pathogens, fungicides..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-agri-400"
          />
        </div>

        {/* Filter Badges */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Crop selector */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 text-[11px]">Crop:</span>
            <div className="flex flex-wrap gap-1">
              {crops.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCrop(c)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    selectedCrop === c
                      ? 'bg-agri-600 text-white'
                      : 'bg-forest-950/60 text-slate-400 hover:text-white border border-forest-800'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Disease Cards List */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">
          Loading agricultural disease knowledge base...
        </div>
      ) : filteredDiseases.length === 0 ? (
        <div className="p-12 text-center text-xs text-slate-400 rounded-2xl agri-card">
          No matching disease conditions found for "{searchQuery}". Try clearing filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDiseases.map((d) => {
            const isExpanded = expandedId === d.disease_id;
            const isHealthy = d.pathogen_type.toLowerCase() === 'healthy';

            return (
              <div
                key={d.disease_id}
                className="rounded-2xl border border-forest-800/80 bg-forest-950/60 hover:border-agri-500/40 transition-all overflow-hidden"
              >
                {/* Header Row */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : d.disease_id)}
                  className="p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-forest-900/30 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isHealthy
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : d.severity_risk === 'Critical'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    }`}>
                      {isHealthy ? (
                        <Sprout className="w-5 h-5" />
                      ) : d.severity_risk === 'Critical' ? (
                        <ShieldAlert className="w-5 h-5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-white">{d.name}</span>
                        <span className="text-[10px] px-2 py-0.2 rounded bg-forest-800 border border-forest-700 text-emerald-300">
                          {d.crop}
                        </span>
                      </div>
                      {d.scientific_name && (
                        <span className="text-xs text-slate-400 italic">
                          {d.scientific_name} • {d.pathogen_type}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      d.severity_risk === 'Critical'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                        : d.severity_risk === 'High'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : d.severity_risk === 'Medium'
                        ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      Risk: {d.severity_risk}
                    </span>

                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-2 border-t border-forest-800/60 bg-forest-900/20 space-y-4 text-xs">
                    {/* Symptoms */}
                    <div>
                      <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-1 flex items-center gap-1.5 text-amber-300">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Diagnostic Visual Symptoms
                      </h4>
                      <p className="text-slate-300 leading-relaxed bg-forest-950/60 p-3 rounded-xl border border-forest-800">
                        {d.symptoms}
                      </p>
                    </div>

                    {/* Causes & Environmental Drivers */}
                    <div>
                      <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-1 flex items-center gap-1.5 text-sky-300">
                        <Bug className="w-3.5 h-3.5" />
                        Pathogen & Environmental Drivers
                      </h4>
                      <p className="text-slate-300 leading-relaxed bg-forest-950/60 p-3 rounded-xl border border-forest-800">
                        {d.causes}
                      </p>
                    </div>

                    {/* Integrated Pest Management (Preventive, Chemical, Organic) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                      <div className="p-3.5 rounded-xl bg-forest-950/80 border border-forest-800">
                        <h5 className="font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Preventive Cultural Practices
                        </h5>
                        <p className="text-slate-300 leading-relaxed text-[11px]">
                          {d.preventive_measures}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-forest-950/80 border border-forest-800">
                        <h5 className="font-bold text-sky-400 mb-1 flex items-center gap-1.5">
                          <Sprout className="w-3.5 h-3.5" />
                          Bio-Control / Organic
                        </h5>
                        <p className="text-slate-300 leading-relaxed text-[11px]">
                          {d.organic_control}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-forest-950/80 border border-forest-800">
                        <h5 className="font-bold text-amber-400 mb-1 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Chemical Intervention
                        </h5>
                        <p className="text-slate-300 leading-relaxed text-[11px]">
                          {d.chemical_control}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default DiseasesPage;
