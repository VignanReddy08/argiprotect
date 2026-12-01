import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanLine,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  Droplets,
} from 'lucide-react';
import { api, getFullImageUrl } from '../services/api';
import type { AnalyticsOverview, AnalyticsDiseases, ScanItem } from '../types';

export const DashboardPage: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [diseaseAnalytics, setDiseaseAnalytics] = useState<AnalyticsDiseases | null>(null);
  const [recentScans, setRecentScans] = useState<ScanItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      const [ovData, scansData, disData] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getScans({ limit: 6, sort: 'desc' }),
        api.getAnalyticsDiseases(),
      ]);
      setOverview(ovData);
      setRecentScans(scansData);
      setDiseaseAnalytics(disData);
    } catch (err: any) {
      setError(err.message || 'Unable to reach diagnostics server.');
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

  const priorityAlerts = recentScans
    .filter((s) => s.health_status === 'Diseased' && (s.urgency === 'High' || s.urgency === 'Critical'))
    .slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Field Health Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Crop leaf inspections, active disease alerts, and treatment notes.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-[#d6dbd4] text-xs font-medium transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            to="/detect"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>Diagnose Leaf</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={handleRefresh} className="font-medium underline">
            Retry
          </button>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Total Scans</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1.5 tabular-nums">
            {loading ? '—' : overview?.total_scans ?? 0}
          </div>
          <div className="text-xs text-slate-400 mt-1">Recorded leaf checks</div>
        </div>

        <div className="surface-card rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Healthy Foliage</div>
          <div className="text-2xl font-semibold text-[#15803d] mt-1.5 tabular-nums">
            {loading ? '—' : `${overview?.overall_health_rate ?? 0}%`}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {overview?.healthy_count ?? 0} healthy · {overview?.diseased_count ?? 0} diseased
          </div>
        </div>

        <div className="surface-card rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Active Alerts</div>
          <div className="text-2xl font-semibold text-red-700 mt-1.5 tabular-nums">
            {loading ? '—' : overview?.active_alerts ?? 0}
          </div>
          <div className="text-xs text-slate-500 mt-1">High &amp; critical urgency</div>
        </div>

        <div className="surface-card rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Avg. Confidence</div>
          <div className="text-2xl font-semibold text-slate-900 mt-1.5 tabular-nums">
            {loading ? '—' : `${(Number(overview?.avg_confidence ?? 0) * 100).toFixed(1)}%`}
          </div>
          <div className="text-xs text-slate-500 mt-1">Across analyzed leaves</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Inspections */}
        <div className="lg:col-span-8 surface-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#e4e7e2] flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recent Leaf Inspections</h2>
              <p className="text-xs text-slate-500 mt-0.5">Latest crop diagnoses from the field</p>
            </div>
            <Link
              to="/history"
              className="text-xs font-medium text-[#15803d] hover:text-[#166534] inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentScans.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No leaf scans recorded yet. Click &ldquo;Diagnose Leaf&rdquo; to inspect a crop sample.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] font-medium text-slate-500 bg-[#f9faf8] border-b border-[#e4e7e2]">
                  <tr>
                    <th className="py-2.5 px-4">Sample</th>
                    <th className="py-2.5 px-4">Crop</th>
                    <th className="py-2.5 px-4">Condition</th>
                    <th className="py-2.5 px-4">Severity</th>
                    <th className="py-2.5 px-4">Confidence</th>
                    <th className="py-2.5 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef0ec]">
                  {recentScans.map((scan) => (
                    <tr key={scan.scan_id} className="hover:bg-[#fafbf9] transition-colors">
                      <td className="py-3 px-4">
                        <div className="w-9 h-9 rounded-md overflow-hidden border border-[#e4e7e2] bg-slate-100">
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
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {scan.crop_type}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800">{scan.predicted_class}</div>
                        {scan.scientific_name && (
                          <div className="text-[11px] text-slate-400 italic">
                            {scan.scientific_name}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            scan.health_status === 'Healthy'
                              ? 'bg-emerald-50 text-emerald-700'
                              : scan.severity_level === 'Severe'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {scan.health_status === 'Healthy' ? 'Healthy' : scan.severity_level}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 tabular-nums">
                        {(scan.confidence * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500 whitespace-nowrap">
                        {new Date(scan.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Crop Breakdown & Priority Alerts */}
        <div className="lg:col-span-4 space-y-5">
          {/* Crop Summary */}
          <div className="surface-card rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900">Crop Health Summary</h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">Healthy vs. affected scans by crop</p>

            {diseaseAnalytics && diseaseAnalytics.crop_counts.length > 0 ? (
              <div className="space-y-3">
                {diseaseAnalytics.crop_counts.map((item) => {
                  const healthyPct = item.total > 0 ? Math.round((item.healthy / item.total) * 100) : 0;
                  return (
                    <div key={item.crop}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-800">{item.crop}</span>
                        <span className="text-slate-500">
                          {item.healthy} ok · {item.diseased} affected
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-red-100 overflow-hidden">
                        <div
                          className="h-full bg-[#16a34a] rounded-full"
                          style={{ width: `${healthyPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No crop scan statistics available yet.</p>
            )}
          </div>

          {/* Priority Treatment Notes */}
          <div className="surface-card rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">Priority Treatments</h2>
              <Link
                to="/spray-recommendations"
                className="text-xs font-medium text-[#15803d] hover:text-[#166534]"
              >
                Spray Planner
              </Link>
            </div>

            {priorityAlerts.length === 0 ? (
              <p className="text-xs text-slate-500">No urgent disease alerts at the moment.</p>
            ) : (
              <div className="space-y-3">
                {priorityAlerts.map((alert) => (
                  <div
                    key={alert.scan_id}
                    className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {alert.predicted_class}
                      </span>
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                          alert.urgency === 'Critical'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {alert.urgency}
                      </span>
                    </div>
                    {alert.spray_chemical && (
                      <div className="text-[11px] text-slate-600 flex items-center gap-1.5">
                        <Droplets className="w-3 h-3 text-[#15803d] flex-shrink-0" />
                        <span>{alert.spray_chemical}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
