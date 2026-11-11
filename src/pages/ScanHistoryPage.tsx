import React, { useState, useEffect } from 'react';
import {
  History,
  Search,
  Filter,
  Trash2,
  Eye,
  Download,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  X,
  FileSpreadsheet,
  Cpu,
  Layers,
  SprayCan
} from 'lucide-react';
import { api, getFullImageUrl } from '../services/api';
import type { ScanItem, ScanDetail } from '../types';

export const ScanHistoryPage: React.FC = () => {
  const [scans, setScans] = useState<ScanItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [cropFilter, setCropFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [selectedScan, setSelectedScan] = useState<ScanDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchScans = async () => {
    try {
      setLoading(true);
      const res = await api.getScans({
        crop: cropFilter !== 'All' ? cropFilter : undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        search: searchQuery ? searchQuery : undefined,
        sort: sortOrder,
        limit: 100,
      });
      setScans(res);
    } catch (err) {
      console.error('Failed to fetch scans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, [cropFilter, statusFilter, sortOrder]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchScans();
  };

  const handleOpenDetail = async (scanId: string) => {
    try {
      setLoadingDetail(true);
      const detail = await api.getScanDetails(scanId);
      setSelectedScan(detail);
    } catch (err) {
      console.error('Failed to get scan detail:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDelete = async (scanId: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete scan ${scanId}?`)) return;
    try {
      setDeletingId(scanId);
      await api.deleteScan(scanId);
      setScans(scans.filter((s) => s.scan_id !== scanId));
      if (selectedScan?.scan_id === scanId) {
        setSelectedScan(null);
      }
    } catch (err) {
      console.error('Failed to delete scan:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const exportCSV = () => {
    if (scans.length === 0) return;
    const headers = ['Scan ID', 'Date', 'Crop', 'Diagnosis', 'Confidence', 'Status', 'Severity Level', 'Device'];
    const rows = scans.map((s) => [
      s.scan_id,
      new Date(s.created_at).toLocaleString(),
      s.crop_type,
      `"${s.predicted_class}"`,
      `${(s.confidence * 100).toFixed(1)}%`,
      s.health_status,
      s.severity_level,
      s.edge_device_id,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agrishield_scans_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-forest-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Persistent Scan Archive
            </h1>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-agri-500/20 text-agri-300 border border-agri-500/30">
              Database Records
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Search, filter, and inspect full telemetry and OpenCV annotations for past leaf analyses.
          </p>
        </div>

        <button
          onClick={exportCSV}
          disabled={scans.length === 0}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-forest-900 hover:bg-forest-850 text-slate-300 hover:text-white border border-forest-700 text-xs font-semibold transition-all disabled:opacity-50"
        >
          <FileSpreadsheet className="w-4 h-4 text-agri-400" />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl agri-card flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search scan ID, crop, or disease..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-agri-400"
          />
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-xs">
          {/* Crop Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Crop:</span>
            <select
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-forest-950/80 border border-forest-700 text-xs text-white focus:outline-none"
            >
              <option value="All">All Crops</option>
              <option value="Tomato">Tomato</option>
              <option value="Potato">Potato</option>
              <option value="Pepper Bell">Pepper Bell</option>
              <option value="Corn">Corn</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-forest-950/80 border border-forest-700 text-xs text-white focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Healthy">Healthy</option>
              <option value="Diseased">Diseased</option>
              <option value="Uncertain">Uncertain</option>
            </select>
          </div>

          {/* Sort */}
          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-950/80 hover:bg-forest-850 text-slate-300 border border-forest-700"
            title="Toggle sort order"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-agri-400" />
            <span>{sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
          </button>
        </div>
      </div>

      {/* Scans Table */}
      <div className="rounded-2xl p-6 agri-card">
        {loading ? (
          <div className="p-16 text-center text-xs text-slate-400">
            Querying scan database records...
          </div>
        ) : scans.length === 0 ? (
          <div className="p-16 text-center text-xs text-slate-400">
            No scans found matching current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-forest-800 bg-forest-950/60">
                <tr>
                  <th className="py-3 px-4">Leaf Image</th>
                  <th className="py-3 px-4">Scan ID</th>
                  <th className="py-3 px-4">Date / Time</th>
                  <th className="py-3 px-4">Crop</th>
                  <th className="py-3 px-4">Diagnosis</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-800/60">
                {scans.map((scan) => (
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
                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {new Date(scan.created_at).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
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
                    <td className="py-3 px-4 font-mono text-white">
                      {(scan.confidence * 100).toFixed(1)}%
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
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenDetail(scan.scan_id)}
                          className="p-1.5 rounded-lg bg-forest-850 hover:bg-forest-750 text-agri-400 hover:text-white transition-colors"
                          title="View diagnostic detail"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(scan.scan_id)}
                          disabled={deletingId === scan.scan_id}
                          className="p-1.5 rounded-lg bg-forest-850 hover:bg-red-900/60 text-slate-400 hover:text-red-300 transition-colors disabled:opacity-50"
                          title="Delete scan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Detailed Scan Inspection */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-forest-950 border border-forest-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 relative shadow-2xl">
            {/* Close button */}
            <button
              onClick={() => setSelectedScan(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-forest-900 hover:bg-forest-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-emerald-400 text-xs font-semibold">
                  {selectedScan.scan_id}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-forest-800 text-slate-300">
                  {selectedScan.crop_type}
                </span>
              </div>
              <h2 className="text-xl font-black text-white mt-1">
                {selectedScan.predicted_class}
              </h2>
              {selectedScan.scientific_name && (
                <p className="text-xs text-slate-400 italic">
                  {selectedScan.scientific_name}
                </p>
              )}
            </div>

            {/* Image Preview & Annotations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-forest-800 bg-forest-900 aspect-square flex items-center justify-center">
                <img
                  src={getFullImageUrl(selectedScan.annotated_image_url || selectedScan.image_url)}
                  alt="Annotated leaf"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-forest-900/60 border border-forest-800">
                  <div className="text-slate-400 text-[11px]">Model Confidence</div>
                  <div className="text-base font-bold text-white mt-0.5 font-mono">
                    {(selectedScan.confidence * 100).toFixed(1)}%
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-forest-900/60 border border-forest-800">
                  <div className="text-slate-400 text-[11px]">Lesion Coverage</div>
                  <div className="text-base font-bold text-amber-400 mt-0.5 font-mono">
                    {selectedScan.lesion_coverage_percent}%
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-forest-900/60 border border-forest-800">
                  <div className="text-slate-400 text-[11px]">Chlorophyll Vigor Index</div>
                  <div className="text-base font-bold text-emerald-400 mt-0.5 font-mono">
                    {selectedScan.chlorophyll_index}
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendation */}
            <div className="p-4 rounded-xl bg-forest-900/40 border border-forest-800 space-y-2 text-xs">
              <div className="font-bold text-white uppercase text-[11px] tracking-wider flex items-center gap-2">
                <SprayCan className="w-3.5 h-3.5 text-agri-400" />
                Agronomic Prescription Summary
              </div>
              <p className="text-slate-300 leading-relaxed">
                {selectedScan.recommended_action}
              </p>
              {selectedScan.spray_chemical && (
                <div className="pt-2 text-[11px] text-emerald-300 font-mono">
                  Chemical: {selectedScan.spray_chemical} | Dosage: {selectedScan.spray_dosage || '2.0 L/ha'}
                </div>
              )}
            </div>

            {selectedScan.notes && (
              <div className="p-3 rounded-xl bg-forest-900/30 border border-forest-800 text-xs">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Field Notes:</span>
                <span className="text-slate-200">{selectedScan.notes}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default ScanHistoryPage;
