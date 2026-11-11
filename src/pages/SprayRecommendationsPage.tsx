import React, { useState } from 'react';
import {
  SprayCan,
  ShieldAlert,
  Wind,
  Thermometer,
  Droplets,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Info,
  Sliders,
  DollarSign,
  TrendingDown
} from 'lucide-react';
import { api } from '../services/api';
import type { SprayPlanResponse, SprayPlanRequest } from '../types';

export const SprayRecommendationsPage: React.FC = () => {
  const [formData, setFormData] = useState<SprayPlanRequest>({
    plot_name: 'Plot A - North Acre',
    crop: 'Tomato',
    disease_detected: 'Tomato Early Blight',
    severity_percent: 28.0,
    field_area_ha: 2.5,
    equipment_type: 'Boom Sprayer',
    weather_temperature_c: 24.5,
    weather_wind_speed_kmh: 7.2,
    weather_humidity_percent: 65.0,
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [plan, setPlan] = useState<SprayPlanResponse | null>(null);
  const [simulatingSpray, setSimulatingSpray] = useState<boolean>(false);
  const [simProgress, setSimProgress] = useState<number>(0);
  const [simLog, setSimLog] = useState<string>('');

  const handleGeneratePlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      const res = await api.createFieldPlan(formData);
      setPlan(res);
      setSimulatingSpray(false);
      setSimProgress(0);
    } catch (err) {
      console.error('Failed to create spraying plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunSimulation = () => {
    setSimulatingSpray(true);
    setSimProgress(0);
    setSimLog('Initializing simulated nozzle telemetry on Edge Controller...');

    const interval = setInterval(() => {
      setSimProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setSimLog('Simulation complete: 100% of prescribed VRS zones executed.');
          return 100;
        }
        if (prev === 25) {
          setSimLog('Zone-1 (High Density Hotspot): Discharging 120% target rate...');
        } else if (prev === 60) {
          setSimLog('Zone-2 (Buffer Perimeter): Throttling nozzle flow to 80% rate...');
        } else if (prev === 85) {
          setSimLog('Zone-3 (Healthy Foliage): Solenoid valves closed (Zero Chemical Input)...');
        }
        return prev + 5;
      });
    }, 150);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-forest-800/80">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Precision-Spraying Recommendation Engine
          </h1>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-agri-500/20 text-agri-300 border border-agri-500/30">
            Variable-Rate (VRS)
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Calculate targeted chemical dosages, droplet spectrums, and variable-rate zones based on AI canopy severity.
        </p>
      </div>

      {/* Hardware Disclaimer Alert */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3.5 text-xs text-amber-200">
        <Info className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="text-white block font-semibold">
            Hardware Simulation & Safety Notice
          </strong>
          <p className="text-amber-200/90 leading-relaxed text-[11px] mt-0.5">
            Physical spraying drones or boom sprayers are <strong>NOT physically connected</strong> in this deployment. 
            All sprayer control actions and flight paths operate in <strong>Simulated Hardware Mode</strong> for academic evaluation. 
            No physical agrochemicals are discharged.
          </p>
        </div>
      </div>

      {/* Main Grid: Form Left (5 cols) & Output Plan Right (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-5">
          <form onSubmit={handleGeneratePlan} className="rounded-2xl p-6 agri-card space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
              <Sliders className="w-4 h-4 text-agri-400" />
              Field & Crop Parameters
            </h2>

            {/* Plot selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Field Plot / Quadrant
              </label>
              <select
                value={formData.plot_name}
                onChange={(e) => setFormData({ ...formData, plot_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-white focus:outline-none focus:border-agri-400"
              >
                <option value="Plot A - North Acre">Plot A - North Acre (Open Field)</option>
                <option value="Plot B - Greenhouse 2">Plot B - Greenhouse 2 (Hydroponic)</option>
                <option value="Plot C - Southern Ridge">Plot C - Southern Ridge (Drip-Irrigated)</option>
              </select>
            </div>

            {/* Target condition */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Target Disease Condition
              </label>
              <select
                value={formData.disease_detected}
                onChange={(e) => setFormData({ ...formData, disease_detected: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-white focus:outline-none focus:border-agri-400"
              >
                <option value="Tomato Early Blight">Tomato Early Blight (Alternaria)</option>
                <option value="Tomato Late Blight">Tomato Late Blight (Phytophthora)</option>
                <option value="Tomato Bacterial Spot">Tomato Bacterial Spot (Xanthomonas)</option>
                <option value="Healthy Foliage">Healthy Foliage (Zero Chemical Test)</option>
              </select>
            </div>

            {/* Severity Slider */}
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Canopy Severity Percentage:</span>
                <span className="font-mono text-emerald-300 font-bold">{formData.severity_percent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                step="1"
                value={formData.severity_percent}
                onChange={(e) => setFormData({ ...formData, severity_percent: parseFloat(e.target.value) })}
                className="w-full accent-agri-500 cursor-pointer"
              />
            </div>

            {/* Field Area & Equipment */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Area (Hectares)
                </label>
                <input
                  type="number"
                  min="0.1"
                  max="100"
                  step="0.5"
                  value={formData.field_area_ha}
                  onChange={(e) => setFormData({ ...formData, field_area_ha: parseFloat(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-white focus:outline-none focus:border-agri-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Spraying Rig
                </label>
                <select
                  value={formData.equipment_type}
                  onChange={(e) => setFormData({ ...formData, equipment_type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-white focus:outline-none focus:border-agri-400"
                >
                  <option value="Boom Sprayer">Boom Sprayer (Tractor)</option>
                  <option value="Drone Hexacopter">UAV Drone Hexacopter</option>
                  <option value="Backpack Knapsack">Backpack Knapsack</option>
                </select>
              </div>
            </div>

            {/* Weather inputs */}
            <div className="pt-2 border-t border-forest-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Field Microclimate
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-amber-400" /> Temp (°C)
                  </span>
                  <input
                    type="number"
                    value={formData.weather_temperature_c}
                    onChange={(e) => setFormData({ ...formData, weather_temperature_c: parseFloat(e.target.value) || 20 })}
                    className="w-full px-2 py-1.5 rounded-lg bg-forest-950/80 border border-forest-700 text-xs text-white mt-1"
                  />
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Wind className="w-3 h-3 text-sky-400" /> Wind (km/h)
                  </span>
                  <input
                    type="number"
                    value={formData.weather_wind_speed_kmh}
                    onChange={(e) => setFormData({ ...formData, weather_wind_speed_kmh: parseFloat(e.target.value) || 5 })}
                    className="w-full px-2 py-1.5 rounded-lg bg-forest-950/80 border border-forest-700 text-xs text-white mt-1"
                  />
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-emerald-400" /> Humidity (%)
                  </span>
                  <input
                    type="number"
                    value={formData.weather_humidity_percent}
                    onChange={(e) => setFormData({ ...formData, weather_humidity_percent: parseFloat(e.target.value) || 60 })}
                    className="w-full px-2 py-1.5 rounded-lg bg-forest-950/80 border border-forest-700 text-xs text-white mt-1"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-agri-600 to-agri-500 hover:from-agri-500 hover:to-agri-400 text-white font-bold text-xs shadow-md shadow-agri-950 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
            >
              <SprayCan className="w-4 h-4" />
              <span>{loading ? 'Synthesizing Prescription...' : 'Generate Variable-Rate Prescription'}</span>
            </button>
          </form>
        </div>

        {/* Prescription Output Column */}
        <div className="lg:col-span-7">
          {!plan ? (
            <div className="h-full min-h-[420px] rounded-2xl p-8 agri-card flex flex-col items-center justify-center text-center border-dashed">
              <div className="w-16 h-16 rounded-3xl bg-forest-900 border border-forest-800 flex items-center justify-center text-slate-500 mb-4">
                <SprayCan className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-300 mb-1">
                Prescription Planner Ready
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mb-4">
                Adjust the field parameters on the left and click "Generate Variable-Rate Prescription" 
                to compute active chemical requirements, nozzle specifications, and weather safety.
              </p>
              <button
                onClick={() => handleGeneratePlan()}
                className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-750 text-agri-300 border border-forest-700 text-xs font-semibold transition-colors"
              >
                Load Default Plot A Plan
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Prescription Header */}
              <div className="rounded-2xl p-6 agri-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-forest-800/80 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-400 text-[11px] font-semibold">
                      {plan.plan_id}
                    </span>
                    <span className="text-slate-400">• {plan.plot_name}</span>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    plan.urgency === 'Critical' ? 'bg-red-500/20 text-red-300 border border-red-500/40' :
                    plan.urgency === 'High' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                    'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}>
                    Urgency: {plan.urgency}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">
                    Target: {plan.target_condition}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {plan.recommendation_summary}
                  </p>
                </div>

                {/* Key Chemical Prescription Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-forest-950/70 border border-forest-800">
                    <span className="text-[10px] text-slate-400 uppercase">Chemical Needed</span>
                    <div className="text-xs font-bold text-emerald-400 mt-0.5 truncate" title={plan.chemical_prescription.total_product_required}>
                      {plan.chemical_prescription.total_product_required}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-forest-950/70 border border-forest-800">
                    <span className="text-[10px] text-slate-400 uppercase">Carrier Water</span>
                    <div className="text-xs font-bold text-sky-400 mt-0.5 truncate">
                      {plan.chemical_prescription.total_carrier_volume}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-forest-950/70 border border-forest-800">
                    <span className="text-[10px] text-slate-400 uppercase">Safe Harvest (PHI)</span>
                    <div className="text-xs font-bold text-amber-400 mt-0.5">
                      {plan.chemical_prescription.pre_harvest_interval_days} Days
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-forest-950/70 border border-forest-800">
                    <span className="text-[10px] text-slate-400 uppercase">Chemical Savings</span>
                    <div className="text-xs font-bold text-emerald-300 mt-0.5 flex items-center gap-0.5">
                      <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
                      {plan.chemical_prescription.savings_vs_blanket_percent}% (VRS)
                    </div>
                  </div>
                </div>
              </div>

              {/* Variable-Rate Prescription Zones */}
              <div className="rounded-2xl p-6 agri-card">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-agri-400" />
                  Variable-Rate Spraying (VRS) Zones
                </h4>

                <div className="space-y-2.5">
                  {plan.variable_rate_prescription.map((zone) => (
                    <div
                      key={zone.zone_id}
                      className="p-3.5 rounded-xl bg-forest-950/80 border border-forest-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">{zone.zone_id}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Area: {zone.area_ha} ha | Severity: {zone.severity_range}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-emerald-400 font-bold text-xs">
                          {zone.target_dosage}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          zone.application_rate_percent > 100
                            ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                            : zone.application_rate_percent > 0
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}>
                          {zone.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spray Rig Simulation Runner */}
              <div className="rounded-2xl p-6 bg-forest-900/40 border border-forest-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Simulated Sprayer Rig Telemetry
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      {plan.hardware_note}
                    </p>
                  </div>

                  <button
                    onClick={handleRunSimulation}
                    disabled={simulatingSpray && simProgress < 100}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-agri-600 hover:bg-agri-500 text-white text-xs font-bold transition-all disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{simulatingSpray ? 'Executing Simulation...' : 'Simulate Spray Run'}</span>
                  </button>
                </div>

                {simulatingSpray && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs font-mono text-slate-300">
                      <span>{simLog}</span>
                      <span>{simProgress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-forest-950 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-agri-500 to-emerald-400 transition-all duration-200 rounded-full"
                        style={{ width: `${simProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default SprayRecommendationsPage;
