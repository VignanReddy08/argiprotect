import React, { useState } from 'react';
import { Droplets, Wind, Thermometer, CloudRain, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import type { SprayPlanResponse, SprayPlanRequest } from '../types';

const DISEASE_OPTIONS = [
  { crop: 'Paddy', label: 'Paddy Leaf Blast (Magnaporthe oryzae)', value: 'Paddy Leaf Blast' },
  { crop: 'Paddy', label: 'Paddy Bacterial Leaf Blight (BLB)', value: 'Paddy Bacterial Leaf Blight' },
  { crop: 'Paddy', label: 'Paddy Brown Spot', value: 'Paddy Brown Spot' },
  { crop: 'Mirchi', label: 'Mirchi Leaf Curl (Murda)', value: 'Mirchi Leaf Curl (Murda)' },
  { crop: 'Mirchi', label: 'Mirchi Anthracnose / Die-Back', value: 'Mirchi Anthracnose / Die-Back' },
  { crop: 'Mirchi', label: 'Mirchi Cercospora Leaf Spot', value: 'Mirchi Cercospora Leaf Spot' },
  { crop: 'Cotton', label: 'Cotton Bacterial Blight', value: 'Cotton Bacterial Blight' },
  { crop: 'Wheat', label: 'Wheat Brown Leaf Rust', value: 'Wheat Brown Leaf Rust' },
  { crop: 'Groundnut', label: 'Groundnut Tikka Leaf Spot', value: 'Groundnut Tikka Leaf Spot' },
  { crop: 'Tomato', label: 'Tomato Early Blight', value: 'Tomato Early Blight' },
  { crop: 'Tomato', label: 'Tomato Late Blight', value: 'Tomato Late Blight' },
  { crop: 'Paddy', label: 'Healthy Foliage (No Spray Check)', value: 'Healthy Foliage' },
];

export const SprayRecommendationsPage: React.FC = () => {
  const [formData, setFormData] = useState<SprayPlanRequest>({
    plot_name: 'Plot 1 — East Block',
    crop: 'Paddy',
    disease_detected: 'Paddy Leaf Blast',
    severity_percent: 25.0,
    field_area_ha: 2.0,
    equipment_type: 'Backpack Knapsack',
    weather_temperature_c: 27.0,
    weather_wind_speed_kmh: 6.5,
    weather_humidity_percent: 72.0,
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [plan, setPlan] = useState<SprayPlanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDiseaseChange = (value: string) => {
    const match = DISEASE_OPTIONS.find((d) => d.value === value);
    setFormData({
      ...formData,
      disease_detected: value,
      crop: match ? match.crop : formData.crop,
    });
  };

  const handleGeneratePlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const res = await api.createFieldPlan(formData);
      setPlan(res);
    } catch (err: any) {
      setError(err.message || 'Unable to generate spray plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
          Field Spray Planner
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Calculate chemical quantity, water volume, and weather suitability based on field size and severity.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Column */}
        <div className="lg:col-span-5">
          <form onSubmit={handleGeneratePlan} className="surface-card rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Field Parameters</h2>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Field / Plot Name
              </label>
              <input
                type="text"
                value={formData.plot_name}
                onChange={(e) => setFormData({ ...formData, plot_name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 focus:outline-none focus:border-[#15803d]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Condition
              </label>
              <select
                value={formData.disease_detected}
                onChange={(e) => handleDiseaseChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 focus:outline-none focus:border-[#15803d]"
              >
                {DISEASE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-700 mb-1">
                <span className="font-medium">Observed Severity</span>
                <span className="font-mono font-semibold text-slate-900">{formData.severity_percent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                step="1"
                value={formData.severity_percent}
                onChange={(e) => setFormData({ ...formData, severity_percent: parseFloat(e.target.value) })}
                className="w-full accent-[#15803d] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Area (Hectares)
                </label>
                <input
                  type="number"
                  min="0.1"
                  max="200"
                  step="0.25"
                  value={formData.field_area_ha}
                  onChange={(e) => setFormData({ ...formData, field_area_ha: parseFloat(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 focus:outline-none focus:border-[#15803d]"
                />
                <div className="text-[11px] text-slate-400 mt-0.5">
                  ≈ {(formData.field_area_ha * 2.471).toFixed(1)} acres
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Sprayer Equipment
                </label>
                <select
                  value={formData.equipment_type}
                  onChange={(e) => setFormData({ ...formData, equipment_type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 focus:outline-none focus:border-[#15803d]"
                >
                  <option value="Backpack Knapsack">Knapsack / Power Sprayer</option>
                  <option value="Boom Sprayer">Tractor Boom Sprayer</option>
                  <option value="Drone Hexacopter">Agri Drone Sprayer</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-[#eef0ec]">
              <span className="text-xs font-medium text-slate-700 block mb-2">
                Current Weather
              </span>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Thermometer className="w-3 h-3" /> Temp (°C)
                  </span>
                  <input
                    type="number"
                    value={formData.weather_temperature_c}
                    onChange={(e) =>
                      setFormData({ ...formData, weather_temperature_c: parseFloat(e.target.value) || 25 })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 mt-1"
                  />
                </div>

                <div>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Wind className="w-3 h-3" /> Wind (km/h)
                  </span>
                  <input
                    type="number"
                    value={formData.weather_wind_speed_kmh}
                    onChange={(e) =>
                      setFormData({ ...formData, weather_wind_speed_kmh: parseFloat(e.target.value) || 5 })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 mt-1"
                  />
                </div>

                <div>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <CloudRain className="w-3 h-3" /> Humidity (%)
                  </span>
                  <input
                    type="number"
                    value={formData.weather_humidity_percent}
                    onChange={(e) =>
                      setFormData({ ...formData, weather_humidity_percent: parseFloat(e.target.value) || 65 })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 mt-1"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white font-medium text-xs transition-colors disabled:opacity-50"
            >
              {loading ? 'Calculating...' : 'Calculate Spray Plan'}
            </button>
          </form>
        </div>

        {/* Plan Output Column */}
        <div className="lg:col-span-7">
          {!plan ? (
            <div className="surface-card rounded-xl p-10 h-full min-h-[380px] flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-xl bg-[#f6f7f5] border border-[#e4e7e2] flex items-center justify-center text-slate-400 mb-3">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">Spray Schedule Calculator</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
                Set your crop condition, plot area, and weather on the left to compute total chemical and water requirements.
              </p>
              <button
                onClick={() => handleGeneratePlan()}
                className="px-3.5 py-2 rounded-lg bg-[#f6f7f5] hover:bg-slate-100 text-slate-800 border border-[#d6dbd4] text-xs font-medium"
              >
                Calculate Sample Paddy Plan
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary */}
              <div className="surface-card rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#eef0ec]">
                  <div className="text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-700">{plan.plan_id}</span>
                    <span className="mx-1.5">·</span>
                    <span>{plan.plot_name}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      plan.urgency === 'Critical'
                        ? 'bg-red-50 text-red-700'
                        : plan.urgency === 'High'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {plan.urgency} Priority
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900">{plan.target_condition}</h3>
                  <p className="text-xs text-slate-600 mt-1">{plan.recommendation_summary}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                    <div className="text-[11px] text-slate-500">Recommended Product</div>
                    <div className="text-xs font-semibold text-slate-900 mt-0.5">
                      {plan.chemical_prescription.active_chemical}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                    <div className="text-[11px] text-slate-500">Total Product Needed</div>
                    <div className="text-xs font-semibold text-[#15803d] mt-0.5 font-mono">
                      {plan.chemical_prescription.total_product_required}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                    <div className="text-[11px] text-slate-500">Water Volume</div>
                    <div className="text-xs font-semibold text-slate-900 mt-0.5 font-mono">
                      {plan.chemical_prescription.total_carrier_volume}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                    <div className="text-[11px] text-slate-500">Waiting Period (PHI)</div>
                    <div className="text-xs font-semibold text-slate-900 mt-0.5">
                      {plan.chemical_prescription.pre_harvest_interval_days} Days
                    </div>
                  </div>
                </div>
              </div>

              {/* Weather Check */}
              <div
                className={`rounded-xl p-4 border flex items-start gap-3 text-xs ${
                  plan.weather_suitability.is_favorable
                    ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {plan.weather_suitability.is_favorable ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold">
                    Drift Risk: {plan.weather_suitability.drift_risk}
                  </div>
                  <p className="mt-0.5 opacity-90">{plan.weather_suitability.advisory}</p>
                </div>
              </div>

              {/* Zone Breakdown */}
              <div className="surface-card rounded-xl p-5">
                <h4 className="text-xs font-semibold text-slate-900 mb-3">
                  Variable-Rate Application Zones
                </h4>

                <div className="space-y-2.5">
                  {plan.variable_rate_prescription.map((zone) => (
                    <div
                      key={zone.zone_id}
                      className="p-3.5 rounded-lg bg-[#fafbf9] border border-[#e4e7e2] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">{zone.zone_id}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {zone.area_ha} ha · Severity {zone.severity_range}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-slate-800">
                          {zone.target_dosage}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-[#e4e7e2] text-[11px] text-slate-700">
                          {zone.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-slate-500 mt-4 pt-3 border-t border-[#eef0ec]">
                  {plan.hardware_note}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SprayRecommendationsPage;
