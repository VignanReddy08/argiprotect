import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../services/api';
import type { DiseaseKnowledge } from '../types';

const CROPS = ['All', 'Paddy', 'Mirchi', 'Cotton', 'Wheat', 'Groundnut', 'Tomato', 'Potato', 'Maize'];

export const DiseasesPage: React.FC = () => {
  const [diseases, setDiseases] = useState<DiseaseKnowledge[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedId, setExpandedId] = useState<string | null>('paddy_blast');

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

  const filteredDiseases = diseases.filter((d) => {
    const matchCrop = selectedCrop === 'All' || d.crop.toLowerCase() === selectedCrop.toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      q === '' ||
      d.name.toLowerCase().includes(q) ||
      d.crop.toLowerCase().includes(q) ||
      d.symptoms.toLowerCase().includes(q) ||
      d.chemical_control.toLowerCase().includes(q);
    return matchCrop && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
          Crop &amp; Disease Guide
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Foliar symptoms, causes, and control measures for major Indian field crops.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="surface-card rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search disease, symptom, chemical..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#15803d]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CROPS.map((crop) => (
            <button
              key={crop}
              onClick={() => setSelectedCrop(crop)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCrop === crop
                  ? 'bg-[#15803d] text-white'
                  : 'bg-[#f6f7f5] text-slate-600 hover:text-slate-900 border border-[#e4e7e2]'
              }`}
            >
              {crop}
            </button>
          ))}
        </div>
      </div>

      {/* Disease Accordion List */}
      {loading ? (
        <div className="p-10 text-center text-xs text-slate-500">
          Loading crop disease records...
        </div>
      ) : filteredDiseases.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center text-xs text-slate-500">
          No matching disease entries found.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDiseases.map((d) => {
            const isExpanded = expandedId === d.disease_id;
            const isHealthy = d.pathogen_type.toLowerCase() === 'healthy';

            return (
              <div key={d.disease_id} className="surface-card rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : d.disease_id)}
                  className="w-full p-4 sm:px-5 flex items-center justify-between gap-4 text-left hover:bg-[#fafbf9] transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{d.name}</span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#f6f7f5] text-slate-700 border border-[#e4e7e2]">
                        {d.crop}
                      </span>
                    </div>
                    {d.scientific_name && (
                      <div className="text-xs text-slate-500 mt-0.5">
                        <span className="italic">{d.scientific_name}</span> · {d.pathogen_type}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        isHealthy
                          ? 'bg-emerald-50 text-emerald-700'
                          : d.severity_risk === 'Critical'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {isHealthy ? 'Healthy' : `${d.severity_risk} Risk`}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-3 border-t border-[#eef0ec] bg-[#fafbf9] space-y-3 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-lg bg-white border border-[#e4e7e2]">
                        <div className="font-semibold text-slate-800 mb-1">Visual Symptoms</div>
                        <p className="text-slate-600 leading-relaxed">{d.symptoms}</p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-white border border-[#e4e7e2]">
                        <div className="font-semibold text-slate-800 mb-1">Favorable Conditions</div>
                        <p className="text-slate-600 leading-relaxed">{d.causes}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-lg bg-white border border-[#e4e7e2]">
                        <div className="font-semibold text-slate-800 mb-1">Field Prevention</div>
                        <p className="text-slate-600 leading-relaxed">{d.preventive_measures}</p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-white border border-[#e4e7e2]">
                        <div className="font-semibold text-[#15803d] mb-1">Organic / Bio Control</div>
                        <p className="text-slate-600 leading-relaxed">{d.organic_control}</p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-white border border-[#e4e7e2]">
                        <div className="font-semibold text-amber-800 mb-1">Chemical Control</div>
                        <p className="text-slate-600 leading-relaxed">{d.chemical_control}</p>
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
