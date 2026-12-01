import React, { useState, useEffect } from 'react';
import { Search, Trash2, Eye, Download, ArrowUpDown, X } from 'lucide-react';
import { api, getFullImageUrl } from '../services/api';
import type { ScanItem, ScanDetail } from '../types';

const CROP_FILTERS = ['All', 'Paddy', 'Mirchi', 'Cotton', 'Wheat', 'Groundnut', 'Tomato', 'Potato', 'Maize'];

export const ScanHistoryPage: React.FC = () => {
  const [scans, setScans] = useState<ScanItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [cropFilter, setCropFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [selectedScan, setSelectedScan] = useState<ScanDetail | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchScans = async () => {
    try {
      setLoading(true);
      const res = await api.getScans({
        crop: cropFilter !== 'All' ? cropFilter : undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        search: searchQuery || undefined,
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
      const detail = await api.getScanDetails(scanId);
      setSelectedScan(detail);
    } catch (err) {
      console.error('Failed to load scan details:', err);
    }
  };

  const handleDelete = async (scanId: string) => {
    if (!window.confirm(`Delete scan record ${scanId}?`)) return;
    try {
      setDeletingId(scanId);
      await api.deleteScan(scanId);
      setScans(scans.filter((s) => s.scan_id !== scanId));
      if (selectedScan?.scan_id === scanId) setSelectedScan(null);
    } catch (err) {
      console.error('Failed to delete scan:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const exportCSV = () => {
    if (scans.length === 0) return;
    const headers = ['Scan ID', 'Date', 'Crop', 'Diagnosis', 'Confidence', 'Status', 'Severity'];
    const rows = scans.map((s) => [
      s.scan_id,
      new Date(s.created_at).toLocaleString(),
      s.crop_type,
      `"${s.predicted_class}"`,
      `${(s.confidence * 100).toFixed(1)}%`,
      s.health_status,
      s.severity_level,
    ]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `agrishield_scans_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Scan History
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Search and review past leaf inspections and treatment notes.
          </p>
        </div>

        <button
          onClick={exportCSV}
          disabled={scans.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-[#d6dbd4] text-xs font-medium transition-colors disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="surface-card rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search scan ID, crop, disease..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#15803d]"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <select
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-800 focus:outline-none"
          >
            {CROP_FILTERS.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Crops' : c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-800 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Healthy">Healthy</option>
            <option value="Diseased">Diseased</option>
            <option value="Uncertain">Uncertain</option>
          </select>

          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#fafbf9] hover:bg-slate-100 text-slate-700 border border-[#d6dbd4]"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{sortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="surface-card rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading scans...</div>
        ) : scans.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No scans match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-medium text-slate-500 bg-[#f9faf8] border-b border-[#e4e7e2]">
                <tr>
                  <th className="py-2.5 px-4">Sample</th>
                  <th className="py-2.5 px-4">Scan ID</th>
                  <th className="py-2.5 px-4">Crop</th>
                  <th className="py-2.5 px-4">Condition</th>
                  <th className="py-2.5 px-4">Confidence</th>
                  <th className="py-2.5 px-4">Severity</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef0ec]">
                {scans.map((scan) => (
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
                    <td className="py-3 px-4 font-mono text-slate-600">{scan.scan_id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{scan.crop_type}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{scan.predicted_class}</div>
                      {scan.scientific_name && (
                        <div className="text-[11px] text-slate-400 italic">{scan.scientific_name}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {(scan.confidence * 100).toFixed(1)}%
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
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(scan.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleOpenDetail(scan.scan_id)}
                          className="p-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                          title="View details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(scan.scan_id)}
                          disabled={deletingId === scan.scan_id}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 disabled:opacity-50"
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

      {/* Detail Modal */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#e4e7e2] rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 relative shadow-xl">
            <button
              onClick={() => setSelectedScan(null)}
              className="absolute top-4 right-4 p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <div className="text-xs text-slate-500">
                <span className="font-mono">{selectedScan.scan_id}</span> · {selectedScan.crop_type}
              </div>
              <h2 className="text-lg font-semibold text-slate-900 mt-1">
                {selectedScan.predicted_class}
              </h2>
              {selectedScan.scientific_name && (
                <p className="text-xs text-slate-500 italic">{selectedScan.scientific_name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg overflow-hidden border border-[#e4e7e2] bg-slate-50 aspect-square flex items-center justify-center">
                <img
                  src={getFullImageUrl(selectedScan.annotated_image_url || selectedScan.image_url)}
                  alt="Annotated leaf"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                  <div className="text-slate-500">Confidence</div>
                  <div className="text-sm font-semibold text-slate-900 font-mono mt-0.5">
                    {(selectedScan.confidence * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                  <div className="text-slate-500">Lesion Coverage</div>
                  <div className="text-sm font-semibold text-slate-900 font-mono mt-0.5">
                    {selectedScan.lesion_coverage_percent}%
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                  <div className="text-slate-500">Chlorophyll Index</div>
                  <div className="text-sm font-semibold text-[#15803d] font-mono mt-0.5">
                    {selectedScan.chlorophyll_index}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#fafbf9] border border-[#e4e7e2] space-y-1.5 text-xs">
              <div className="font-semibold text-slate-900">Recommended Action</div>
              <p className="text-slate-700 leading-relaxed">{selectedScan.recommended_action}</p>
              {selectedScan.spray_chemical && selectedScan.spray_chemical !== 'None (Healthy Foliage)' && (
                <div className="pt-1.5 text-slate-600 font-mono text-[11px]">
                  {selectedScan.spray_chemical} · {selectedScan.spray_dosage}
                </div>
              )}
            </div>

            {selectedScan.notes && (
              <div className="text-xs text-slate-600">
                <span className="font-medium text-slate-800">Notes: </span>
                {selectedScan.notes}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScanHistoryPage;
