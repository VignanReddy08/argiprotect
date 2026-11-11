import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Scan,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Cpu,
  CloudCheck,
  ArrowUpRight,
  RefreshCw,
  ShieldAlert,
  Sprout,
  SprayCan,
  Layers,
  Clock,
  Eye
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { api, getFullImageUrl } from '../services/api';
import type { AnalyticsOverview, ScanItem, DeviceStatusItem } from '../types';

export const DashboardPage: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [recentScans, setRecentScans] = useState<ScanItem[]>([]);
  const [edgeDevice, setEdgeDevice] = useState<DeviceStatusItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      const [ovData, scansData, devData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getScans({ limit: 6, sort: 'desc' }),
        api.getDeviceStatus(),
      ]);
      setOverview(ovData);
      setRecentScans(scansData);
      if (devData.devices && devData.devices.length > 0) {
        setEdgeDevice(devData.devices[0]);
      }
    } catch (err: any) {
      console.error('Failed to load dashboard data:', err);
      setError(err.message || 'Error loading dashboard metrics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // Pie chart data
  const healthDistributionData = overview
    ? [
        { name: 'Healthy', value: overview.healthy_count, color: '#22c55e' },
        { name: 'Diseased', value: overview.diseased_count, color: '#ef4444' },
        { name: 'Uncertain', value: overview.uncertain_count, color: '#f59e0b' },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-forest-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Farmer Command Dashboard
            </h1>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-agri-500/20 text-agri-300 border border-agri-500/30">
              Real-time Edge Stream
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Live telemetry, crop health metrics, recent pathogen alerts, and edge device status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-forest-900 hover:bg-forest-850 text-slate-300 hover:text-white border border-forest-700/80 text-xs font-semibold transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-agri-400' : ''}`} />
            <span>{refreshing ? 'Updating...' : 'Refresh Telemetry'}</span>
          </button>

          <Link
            to="/detect"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-agri-500 hover:bg-agri-400 text-white text-xs font-semibold shadow-md shadow-agri-950 transition-all hover:scale-105"
          >
            <Scan className="w-4 h-4" />
            <span>New Leaf Scan</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>{error} Operating in demonstration telemetry mode.</span>
          </div>
          <button onClick={handleRefresh} className="underline text-amber-200 text-xs">
            Retry
          </button>
        </div>
      )}

      {/* 1. Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Scans */}
        <div className="rounded-2xl p-5 agri-card agri-card-hover relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Leaf Scans</span>
            <div className="w-8 h-8 rounded-lg bg-forest-800 border border-forest-700 flex items-center justify-center text-agri-400">
              <Scan className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {loading ? '...' : overview?.total_scans ?? 0}
            </span>
            <span className="text-[11px] font-semibold text-emerald-400">
              +14% this week
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Persisted in SQLite/PostgreSQL
          </p>
        </div>

        {/* Card 2: Healthy Foliage Ratio */}
        <div className="rounded-2xl p-5 agri-card agri-card-hover relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Canopy Health Index</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-700/50 flex items-center justify-center text-emerald-400">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-400">
              {loading ? '...' : `${overview?.overall_health_rate ?? 0}%`}
            </span>
            <span className="text-[11px] text-slate-300">
              ({overview?.healthy_count ?? 0} Healthy)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {overview?.diseased_count ?? 0} diseased leaves detected
          </p>
        </div>

        {/* Card 3: Active Disease Alerts */}
        <div className="rounded-2xl p-5 agri-card agri-card-hover relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">High-Urgency Alerts</span>
            <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-red-700/50 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-red-400">
              {loading ? '...' : overview?.active_alerts ?? 0}
            </span>
            <span className="text-[11px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30 font-medium">
              Action Req.
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Targeted spraying recommended
          </p>
        </div>

        {/* Card 4: Edge Inference Latency */}
        <div className="rounded-2xl p-5 agri-card agri-card-hover relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Edge Processing</span>
            <div className="w-8 h-8 rounded-lg bg-sky-950/60 border border-sky-700/50 flex items-center justify-center text-sky-400">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-sky-300">
              {loading ? '...' : `${overview?.avg_inference_latency_ms ?? 42.3}ms`}
            </span>
            <span className="text-[11px] text-slate-400">Jetson Nano</span>
          </div>
          <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Confidence: {(Number(overview?.avg_confidence ?? 0.94) * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* 2. Charts & Edge Device Telemetry Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Distribution Chart (2 cols on lg) */}
        <div className="lg:col-span-2 rounded-2xl p-6 agri-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Canopy Health Distribution</h2>
              <p className="text-xs text-slate-400">Healthy vs Diseased vs Uncertain leaf scans</p>
            </div>
            <Link to="/analytics" className="text-xs text-agri-400 hover:text-agri-300 flex items-center gap-1">
              Deep Analytics <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="h-64 w-64 relative flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={healthDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {healthDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: '#072112',
                      borderColor: '#154e2f',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-white">{overview?.total_scans ?? 0}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">Total</span>
              </div>
            </div>

            {/* Legend & Stats Breakdown */}
            <div className="flex-1 w-full space-y-3">
              <div className="p-3 rounded-xl bg-forest-900/60 border border-forest-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-white">Healthy Plants</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-400">{overview?.healthy_count ?? 0}</span>
                  <span className="text-[10px] text-slate-400 ml-1.5">
                    ({overview ? Math.round((overview.healthy_count / Math.max(overview.total_scans, 1)) * 100) : 0}%)
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-forest-900/60 border border-forest-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-xs font-medium text-white">Infected / Blighted</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-red-400">{overview?.diseased_count ?? 0}</span>
                  <span className="text-[10px] text-slate-400 ml-1.5">
                    ({overview ? Math.round((overview.diseased_count / Math.max(overview.total_scans, 1)) * 100) : 0}%)
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-forest-900/60 border border-forest-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-xs font-medium text-white">Uncertain / Re-scan</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-amber-400">{overview?.uncertain_count ?? 0}</span>
                  <span className="text-[10px] text-slate-400 ml-1.5">
                    ({overview ? Math.round((overview.uncertain_count / Math.max(overview.total_scans, 1)) * 100) : 0}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Edge Device Telemetry Card (1 col on lg) */}
        <div className="rounded-2xl p-6 agri-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-agri-400" />
                <h2 className="text-base font-bold text-white">Edge Node Telemetry</h2>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                Online
              </span>
            </div>

            <div className="p-3 rounded-xl bg-forest-950/80 border border-forest-800 text-xs mb-4">
              <div className="font-semibold text-slate-200">
                {edgeDevice?.name || 'Jetson Nano 4GB AI Edge Node'}
              </div>
              <div className="text-[11px] text-emerald-400/90 font-mono mt-0.5">
                Device ID: {edgeDevice?.device_id || 'EDGE-JETSON-NX-01'}
              </div>
            </div>

            {/* Hardware meters */}
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>CPU Utilization</span>
                  <span className="font-mono text-emerald-300">{edgeDevice?.cpu_percent ?? 26.4}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-forest-900 overflow-hidden">
                  <div
                    className="h-full bg-agri-500 rounded-full transition-all duration-500"
                    style={{ width: `${edgeDevice?.cpu_percent ?? 26}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>RAM Usage</span>
                  <span className="font-mono text-emerald-300">{edgeDevice?.memory_percent ?? 42.0}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-forest-900 overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-500"
                    style={{ width: `${edgeDevice?.memory_percent ?? 42}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Core Temperature</span>
                  <span className="font-mono text-amber-300">{edgeDevice?.temperature_c ?? 46.2} °C</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-forest-900 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(((edgeDevice?.temperature_c ?? 46) / 80) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-forest-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">AWS Cloud Gateway</span>
            <span className="text-sky-300 font-mono text-[11px] flex items-center gap-1">
              <CloudCheck className="w-3.5 h-3.5" />
              Synced (Zero Lag)
            </span>
          </div>
        </div>
      </div>

      {/* 3. Recent Scans Table */}
      <div className="rounded-2xl p-6 agri-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold text-white">Recent Leaf Scans</h2>
            <p className="text-xs text-slate-400">Real-time scan stream saved to persistent storage</p>
          </div>
          <Link
            to="/history"
            className="text-xs font-semibold text-agri-400 hover:text-agri-300 flex items-center gap-1"
          >
            View Complete Scan History ({overview?.total_scans ?? 0}) <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentScans.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No scans recorded yet. Click "New Leaf Scan" to analyze your first crop leaf!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-forest-800 bg-forest-950/40">
                <tr>
                  <th className="py-3 px-4">Leaf Image</th>
                  <th className="py-3 px-4">Scan ID</th>
                  <th className="py-3 px-4">Crop</th>
                  <th className="py-3 px-4">Diagnosis</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-800/60">
                {recentScans.map((scan) => (
                  <tr key={scan.scan_id} className="hover:bg-forest-900/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-forest-700 bg-forest-900 flex-shrink-0">
                        <img
                          src={getFullImageUrl(scan.annotated_image_url || scan.image_url)}
                          alt={scan.predicted_class}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-emerald-400/90 font-medium">
                      {scan.scan_id}
                    </td>
                    <td className="py-3 px-4 text-white font-medium">
                      {scan.crop_type}
                    </td>
                    <td className="py-3 px-4 text-slate-200">
                      <div>{scan.predicted_class}</div>
                      {scan.scientific_name && (
                        <div className="text-[10px] text-slate-400 italic">
                          {scan.scientific_name}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-white">
                          {(scan.confidence * 100).toFixed(1)}%
                        </span>
                        <div className="w-12 h-1.5 rounded-full bg-forest-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              scan.confidence > 0.85 ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${scan.confidence * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        scan.severity_level === 'Severe'
                          ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                          : scan.severity_level === 'Moderate'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : scan.severity_level === 'Mild'
                          ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {scan.severity_level}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        scan.health_status === 'Healthy'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : scan.health_status === 'Diseased'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {scan.health_status === 'Healthy' ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 text-red-400" />
                        )}
                        {scan.health_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        to={`/history`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-agri-400 hover:text-agri-300"
                      >
                        <Eye className="w-3 h-3" />
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Actionable Field Recommendations Banner */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-forest-900 via-forest-850 to-agri-950 border border-agri-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-agri-500/20 border border-agri-500/40 flex items-center justify-center flex-shrink-0 text-agri-400">
            <SprayCan className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Precision Variable-Rate Spraying Engine</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Turn your AI leaf diagnoses into an actionable field spraying prescription. 
              Calculates active ingredients, carrier water volume, nozzle pressure, and saves up to 28% chemical input.
            </p>
          </div>
        </div>

        <Link
          to="/spray-recommendations"
          className="px-5 py-2.5 rounded-xl bg-agri-500 hover:bg-agri-400 text-white font-semibold text-xs shadow-md shadow-agri-950 transition-all hover:scale-105 flex-shrink-0"
        >
          Configure Spray Plan
        </Link>
      </div>
    </div>
  );
};
export default DashboardPage;
