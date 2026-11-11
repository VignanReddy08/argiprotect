import React, { useState, useEffect } from 'react';
import {
  Server,
  Cpu,
  Cloud,
  CloudCheck,
  Activity,
  Zap,
  RefreshCw,
  Send,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  AlertCircle,
  HardDrive,
  Clock,
  Terminal
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend
} from 'recharts';
import { api } from '../services/api';
import type { EdgeCloudStatusResponse } from '../types';

export const EdgeCloudPage: React.FC = () => {
  const [status, setStatus] = useState<EdgeCloudStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [pinging, setPinging] = useState<boolean>(false);
  const [pingResult, setPingResult] = useState<string | null>(null);
  const [toggling, setToggling] = useState<boolean>(false);

  const fetchStatus = async () => {
    try {
      const res = await api.getDeviceStatus();
      setStatus(res);
    } catch (err) {
      console.error('Failed to fetch edge/cloud status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const handlePing = async (deviceId: string) => {
    try {
      setPinging(true);
      setPingResult(null);
      const res = await api.pingDevice(deviceId);
      setPingResult(`ACK from ${deviceId} (${res.round_trip_ms}ms round-trip)`);
      fetchStatus();
    } catch (err: any) {
      setPingResult(`Ping error: ${err.message}`);
    } finally {
      setPinging(false);
    }
  };

  const handleToggleSimulator = async () => {
    try {
      setToggling(true);
      await api.toggleSimulator();
      fetchStatus();
    } catch (err) {
      console.error('Failed to toggle simulator:', err);
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-forest-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Edge–Cloud Hybrid Telemetry
            </h1>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-agri-500/20 text-agri-300 border border-agri-500/30">
              Infrastructure
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time status of on-device inference micro-controllers and AWS cloud synchronization.
          </p>
        </div>

        {/* Simulator Toggle Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleSimulator}
            disabled={toggling}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
              status?.edge_simulator_enabled
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {status?.edge_simulator_enabled ? (
              <>
                <ToggleRight className="w-4 h-4 text-amber-400" />
                <span>Mode: Hardware Simulator</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-4 h-4 text-emerald-400" />
                <span>Mode: Physical Device Probe</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Simulator / Physical Mode Indicator Banner */}
      <div className={`p-4 rounded-2xl border flex items-start gap-3.5 text-xs ${
        status?.edge_simulator_enabled
          ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
      }`}>
        <Activity className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="text-white block font-semibold">
            {status?.edge_simulator_enabled
              ? 'Edge Hardware Simulator Active (Demonstration Mode)'
              : 'Physical Edge Integration Active'}
          </strong>
          <p className="text-[11px] mt-0.5 leading-relaxed">
            {status?.edge_simulator_enabled
              ? 'In the absence of a physical NVIDIA Jetson or Raspberry Pi plugged in locally, the built-in edge simulator streams realistic CPU load, temperature, and latency telemetry to demonstrate capstone behavior.'
              : 'Physical hardware probe enabled. Listening on local port 5555 for JetPack / Raspberry Pi socket heartbeats.'}
          </p>
        </div>
      </div>

      {/* Edge Devices Grid */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-agri-400" />
          Connected Edge Computing Nodes
        </h2>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading device telemetry...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {status?.devices.map((device) => (
              <div key={device.device_id} className="rounded-2xl p-5 agri-card space-y-4 relative">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">{device.name}</h3>
                    <div className="text-[11px] text-slate-400 font-mono">{device.device_id}</div>
                    <div className="text-[10px] text-emerald-400/90 font-mono mt-0.5">{device.ip_address}</div>
                  </div>

                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    {device.status}
                  </span>
                </div>

                {/* Telemetry metrics */}
                <div className="space-y-2.5 text-xs pt-1">
                  <div>
                    <div className="flex justify-between text-slate-300 text-[11px] mb-1">
                      <span>CPU Utilization</span>
                      <span className="font-mono text-emerald-300 font-semibold">{device.cpu_percent}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-forest-900 overflow-hidden">
                      <div className="h-full bg-agri-500 rounded-full" style={{ width: `${device.cpu_percent}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 text-[11px] mb-1">
                      <span>RAM Consumption</span>
                      <span className="font-mono text-sky-300 font-semibold">{device.memory_percent}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-forest-900 overflow-hidden">
                      <div className="h-full bg-sky-500 rounded-full" style={{ width: `${device.memory_percent}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-forest-800 text-[11px]">
                    <div>
                      <span className="text-slate-400">Core Temp:</span>
                      <div className="font-mono font-bold text-amber-300">{device.temperature_c} °C</div>
                    </div>
                    <div>
                      <span className="text-slate-400">Inference Latency:</span>
                      <div className="font-mono font-bold text-sky-400">{device.last_inference_time_ms} ms</div>
                    </div>
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={() => handlePing(device.device_id)}
                  disabled={pinging}
                  className="w-full py-2 rounded-xl bg-forest-950/80 hover:bg-forest-800 text-slate-300 hover:text-white border border-forest-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <Send className="w-3 h-3 text-agri-400" />
                  <span>Send Keepalive Ping</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {pingResult && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
            {pingResult}
          </div>
        )}
      </div>

      {/* Latency Comparison Chart & AWS Cloud Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Latency Chart (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl p-6 agri-card">
          <h3 className="text-sm font-bold text-white mb-1">
            Edge Inference Latency Comparison
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Jetson Nano (GPU TensorRT) vs Raspberry Pi 4 (CPU INT8) across recent inferences
          </p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={status?.latency_history || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0f3a22" />
                <XAxis dataKey="inference" stroke="#6ee7b7" fontSize={11} />
                <YAxis stroke="#6ee7b7" fontSize={11} unit="ms" />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#072112',
                    borderColor: '#154e2f',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="jetson"
                  name="Jetson Nano (ms)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={{ fill: '#38bdf8', r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="rpi4"
                  name="Raspberry Pi 4 (ms)"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b', r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AWS Cloud Gateway Panel (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl p-6 agri-card flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-sky-400" />
                <h3 className="text-sm font-bold text-white">AWS Cloud Architecture</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                {status?.aws_cloud_mode}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Metadata, severity heatmaps, and telemetry records are buffered on the edge node 
              and synchronized with AWS cloud endpoints.
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-forest-950/80 border border-forest-800 flex items-center justify-between">
                <span className="text-slate-400">S3 Leaf Bucket:</span>
                <span className="font-mono text-emerald-400 text-[11px] truncate max-w-[180px]">
                  {status?.s3_bucket}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-forest-950/80 border border-forest-800 flex items-center justify-between">
                <span className="text-slate-400">DynamoDB Telemetry:</span>
                <span className="font-mono text-emerald-400 text-[11px] truncate max-w-[180px]">
                  {status?.dynamodb_table}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-forest-950/80 border border-forest-800 flex items-center justify-between">
                <span className="text-slate-400">Last Batch Sync:</span>
                <span className="font-mono text-slate-200 text-[11px]">
                  {status?.last_sync_time}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-forest-950/80 border border-forest-800 flex items-center justify-between">
                <span className="text-slate-400">Sync Status:</span>
                <span className="text-emerald-400 font-bold text-[11px] flex items-center gap-1">
                  <CloudCheck className="w-3.5 h-3.5" />
                  {status?.sync_status}
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-forest-800 pt-3">
            In demonstration mode, AWS S3 and DynamoDB calls are simulated locally without incurring AWS billing.
          </div>
        </div>
      </div>

      {/* System Audit Event Log */}
      <div className="rounded-2xl p-6 agri-card">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-agri-400" />
          Recent Infrastructure Audit Logs
        </h3>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {status?.recent_logs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-forest-950/80 border border-forest-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono"
            >
              <div className="flex items-center gap-2">
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                  log.level === 'WARNING'
                    ? 'bg-amber-500/20 text-amber-300'
                    : log.level === 'ERROR'
                    ? 'bg-red-500/20 text-red-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {log.level}
                </span>
                <span className="text-slate-400 text-[11px]">[{log.source}]</span>
                <span className="text-slate-200">{log.message}</span>
              </div>
              <span className="text-slate-500 text-[10px]">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default EdgeCloudPage;
