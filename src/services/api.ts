import type {
  PredictionResponse,
  ScanItem,
  ScanDetail,
  AnalyticsOverview,
  AnalyticsDiseases,
  EdgeCloudStatusResponse,
  DiseaseKnowledge,
  SprayPlanRequest,
  SprayPlanResponse
} from '../types';

const isViteDev = typeof window !== 'undefined' && window.location.port === '5173';
export const BACKEND_URL = isViteDev ? '' : 'http://127.0.0.1:8000';
export const API_BASE = `${BACKEND_URL}/api`;

async function request(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch {
    throw new Error('Cannot reach diagnostics server. Ensure the backend is running on port 8000.');
  }
}

export function getFullImageUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export const api = {
  // Health
  async getHealth() {
    const res = await request(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
    return res.json();
  },

  // Predict Upload
  async predictLeaf(file: File, notes: string = '', cropHint: string = ''): Promise<PredictionResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const params = new URLSearchParams();
    if (notes) params.set('notes', notes);
    if (cropHint && cropHint !== 'Auto') params.set('crop_hint', cropHint);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await request(`${API_BASE}/predict${query}`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'Prediction failed');
    }
    return res.json();
  },

  // Predict Sample
  async predictSample(sampleKey: string): Promise<PredictionResponse> {
    const res = await request(`${API_BASE}/predict/sample?sample_key=${sampleKey}`, {
      method: 'POST',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'Sample prediction failed');
    }
    return res.json();
  },

  // Scans History
  async getScans(params: {
    crop?: string;
    status?: string;
    search?: string;
    sort?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<ScanItem[]> {
    const query = new URLSearchParams();
    if (params.crop) query.set('crop', params.crop);
    if (params.status) query.set('status', params.status);
    if (params.search) query.set('search', params.search);
    if (params.sort) query.set('sort', params.sort);
    if (params.limit) query.set('limit', params.limit.toString());
    if (params.offset) query.set('offset', params.offset.toString());

    const res = await request(`${API_BASE}/scans?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch scans history');
    return res.json();
  },

  // Scan Details
  async getScanDetails(scanId: string): Promise<ScanDetail> {
    const res = await request(`${API_BASE}/scans/${scanId}`);
    if (!res.ok) throw new Error(`Scan ${scanId} not found`);
    return res.json();
  },

  // Delete Scan
  async deleteScan(scanId: string): Promise<{ message: string; scan_id: string }> {
    const res = await request(`${API_BASE}/scans/${scanId}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Failed to delete scan ${scanId}`);
    return res.json();
  },

  // Analytics
  async getAnalyticsOverview(): Promise<AnalyticsOverview> {
    const res = await request(`${API_BASE}/analytics/overview`);
    if (!res.ok) throw new Error('Failed to fetch analytics overview');
    return res.json();
  },

  async getAnalyticsDiseases(): Promise<AnalyticsDiseases> {
    const res = await request(`${API_BASE}/analytics/diseases`);
    if (!res.ok) throw new Error('Failed to fetch disease analytics');
    return res.json();
  },

  // Devices & Cloud
  async getDeviceStatus(): Promise<EdgeCloudStatusResponse> {
    const res = await request(`${API_BASE}/devices/status`);
    if (!res.ok) throw new Error('Failed to fetch edge/cloud status');
    return res.json();
  },

  async toggleSimulator(): Promise<{ simulator_enabled: boolean; mode: string; message: string }> {
    const res = await request(`${API_BASE}/devices/simulator/toggle`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to toggle simulator');
    return res.json();
  },

  async pingDevice(deviceId: string = 'EDGE-JETSON-NX-01') {
    const res = await request(`${API_BASE}/devices/ping?device_id=${encodeURIComponent(deviceId)}`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to ping device');
    return res.json();
  },

  // Recommendations
  async getRecommendations() {
    const res = await request(`${API_BASE}/recommendations`);
    if (!res.ok) throw new Error('Failed to fetch recommendations guidelines');
    return res.json();
  },

  async createFieldPlan(payload: SprayPlanRequest): Promise<SprayPlanResponse> {
    const res = await request(`${API_BASE}/recommendations/field-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to generate field spraying plan');
    return res.json();
  },

  // Diseases Knowledge Base
  async getDiseases(crop?: string, pathogen?: string): Promise<DiseaseKnowledge[]> {
    const query = new URLSearchParams();
    if (crop) query.set('crop', crop);
    if (pathogen) query.set('pathogen', pathogen);

    const res = await request(`${API_BASE}/diseases?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch disease knowledge base');
    return res.json();
  },

  async getDiseaseDetails(diseaseId: string): Promise<DiseaseKnowledge> {
    const res = await request(`${API_BASE}/diseases/${diseaseId}`);
    if (!res.ok) throw new Error(`Disease ${diseaseId} not found`);
    return res.json();
  },
};
