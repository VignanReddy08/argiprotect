import React, { useState, useEffect } from 'react';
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
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { api } from '../services/api';
import type { AnalyticsDiseases } from '../types';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsDiseases | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.getAnalyticsDiseases();
        setData(res);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
          Field Reports
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Disease occurrence and crop health trends across recorded leaf scans.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-500">Loading field reports...</div>
      ) : !data ? (
        <div className="surface-card rounded-xl p-12 text-center text-xs text-slate-500">
          Unable to load report data.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Row 1: Condition Distribution & Scan Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 surface-card rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Condition Breakdown</h2>
                <p className="text-xs text-slate-500 mt-0.5">Share of detected leaf conditions</p>
              </div>

              <div className="h-56 w-full my-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.distribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                      dataKey="count"
                      nameKey="name"
                    >
                      {data.distribution.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e4e7e2',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#111827',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {data.distribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate max-w-[220px]">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-700 truncate">{item.name}</span>
                    </div>
                    <span className="font-mono text-slate-600">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 surface-card rounded-xl p-5">
              <h2 className="text-sm font-semibold text-slate-900">7-Day Inspection Activity</h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Healthy vs. diseased leaf counts by day
              </p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.timeline} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef0ec" />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e4e7e2',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area
                      type="monotone"
                      dataKey="healthy"
                      name="Healthy"
                      stroke="#16a34a"
                      fill="#dcfce7"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="diseased"
                      name="Diseased"
                      stroke="#dc2626"
                      fill="#fee2e2"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 2: Crop-wise & Confidence */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="surface-card rounded-xl p-5">
              <h2 className="text-sm font-semibold text-slate-900">Crop-Wise Scans</h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Healthy vs. affected leaves per Indian crop
              </p>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.crop_counts} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef0ec" />
                    <XAxis dataKey="crop" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e4e7e2',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="healthy" name="Healthy" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="diseased" name="Diseased" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="surface-card rounded-xl p-5">
              <h2 className="text-sm font-semibold text-slate-900">Confidence Distribution</h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Classification certainty across stored scans
              </p>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.confidence_distribution} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef0ec" />
                    <XAxis dataKey="range" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e4e7e2',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Scans" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
