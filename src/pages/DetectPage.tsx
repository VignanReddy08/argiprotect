import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  UploadCloud,
  FileImage,
  ScanLine,
  AlertCircle,
  ArrowRight,
  Droplets,
} from 'lucide-react';
import { api, getFullImageUrl } from '../services/api';
import type { PredictionResponse } from '../types';

const INDIAN_CROPS = [
  { value: 'Auto', label: 'Auto-detect crop' },
  { value: 'Paddy', label: 'Paddy (Rice)' },
  { value: 'Mirchi', label: 'Mirchi (Chilli)' },
  { value: 'Cotton', label: 'Cotton' },
  { value: 'Wheat', label: 'Wheat' },
  { value: 'Groundnut', label: 'Groundnut' },
  { value: 'Tomato', label: 'Tomato' },
  { value: 'Potato', label: 'Potato' },
  { value: 'Maize', label: 'Maize' },
];

const QUICK_SAMPLES = [
  { key: 'paddy_blast', crop: 'Paddy', label: 'Leaf Blast', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  { key: 'paddy_bacterial_blight', crop: 'Paddy', label: 'Bacterial Blight', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  { key: 'mirchi_leaf_curl', crop: 'Mirchi', label: 'Leaf Curl (Murda)', tone: 'text-red-700 bg-red-50 border-red-200' },
  { key: 'mirchi_anthracnose', crop: 'Mirchi', label: 'Anthracnose', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  { key: 'cotton_bacterial_blight', crop: 'Cotton', label: 'Bacterial Blight', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  { key: 'wheat_leaf_rust', crop: 'Wheat', label: 'Brown Leaf Rust', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  { key: 'paddy_healthy', crop: 'Paddy', label: 'Healthy Leaf', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { key: 'mirchi_healthy', crop: 'Mirchi', label: 'Healthy Leaf', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
];

export const DetectPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cropHint, setCropHint] = useState<string>('Auto');
  const [notes, setNotes] = useState<string>('');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'annotated' | 'raw'>('annotated');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (file: File) => {
    setError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setError('Unsupported file type. Upload a JPEG, PNG, or WebP leaf photo.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File exceeds 10 MB limit. Please select a smaller image.');
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    if (previewUrl && !previewUrl.startsWith('http')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectSample = async (sampleKey: string) => {
    try {
      setError(null);
      setAnalyzing(true);
      setResult(null);
      const data = await api.predictSample(sampleKey);
      setResult(data);
      setPreviewUrl(getFullImageUrl(data.image_url));
      setSelectedFile(null);
    } catch (err: any) {
      setError(err.message || 'Unable to analyze sample image.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    try {
      setError(null);
      setAnalyzing(true);
      setResult(null);
      const data = await api.predictLeaf(selectedFile, notes, cropHint);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Verify the image and try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
          Leaf Disease Diagnosis
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Upload a clear photo of an affected leaf to identify the condition and treatment dosage.
        </p>
      </div>

      {/* Quick Samples */}
      <div className="surface-card rounded-xl p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-slate-800">
            Sample Leaves (Indian Crops)
          </span>
          <span className="text-xs text-slate-500">
            Select a sample to test diagnosis without uploading
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {QUICK_SAMPLES.map((s) => (
            <button
              key={s.key}
              onClick={() => handleSelectSample(s.key)}
              disabled={analyzing}
              className="p-2.5 rounded-lg bg-[#fafbf9] hover:bg-slate-50 border border-[#e4e7e2] text-left transition-colors disabled:opacity-50"
            >
              <div className="text-[11px] font-medium text-slate-500">{s.crop}</div>
              <div className="text-xs font-semibold text-slate-900 mt-0.5">{s.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Column */}
        <div className="lg:col-span-5">
          <div className="surface-card rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Leaf Photo &amp; Crop Details</h2>

            {/* Crop Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Crop Type
              </label>
              <select
                value={cropHint}
                onChange={(e) => setCropHint(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 focus:outline-none focus:border-[#15803d]"
              >
                {INDIAN_CROPS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {!previewUrl ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#d6dbd4] hover:border-[#15803d] rounded-xl p-8 text-center cursor-pointer transition-colors bg-[#fafbf9]"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  className="hidden"
                />
                <div className="w-11 h-11 rounded-lg bg-white border border-[#e4e7e2] flex items-center justify-center mx-auto mb-3 text-slate-600">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="text-xs font-semibold text-slate-900">
                  Click or drag leaf image here
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  JPEG, PNG, or WebP up to 10 MB
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="relative rounded-lg overflow-hidden border border-[#e4e7e2] bg-slate-50 aspect-square flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Leaf preview"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={analyzing}
                      className="px-2.5 py-1 rounded-md bg-white/95 hover:bg-white text-slate-700 text-[11px] font-medium border border-[#d6dbd4] shadow-xs"
                    >
                      Replace
                    </button>
                    <button
                      onClick={handleRemoveImage}
                      disabled={analyzing}
                      className="px-2.5 py-1 rounded-md bg-white/95 hover:bg-red-50 text-red-700 text-[11px] font-medium border border-[#d6dbd4] shadow-xs"
                    >
                      Clear
                    </button>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    className="hidden"
                  />
                </div>

                {selectedFile && (
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="truncate max-w-[200px]">{selectedFile.name}</span>
                    <span>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Field Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Guntur Plot 2, lower canopy leaves"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#d6dbd4] text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#15803d]"
                  />
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={analyzing || !selectedFile}
                  className="w-full py-2.5 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white font-medium text-xs transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <ScanLine className="w-4 h-4" />
                  <span>{analyzing ? 'Analyzing leaf...' : 'Run Leaf Diagnosis'}</span>
                </button>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7">
          {!result ? (
            <div className="surface-card rounded-xl p-10 h-full min-h-[360px] flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-xl bg-[#f6f7f5] border border-[#e4e7e2] flex items-center justify-center text-slate-400 mb-3">
                <FileImage className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">
                {analyzing ? 'Analyzing Leaf Image...' : 'No Diagnosis Selected'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                {analyzing
                  ? 'Measuring lesion coverage, chlorophyll vigor, and matching foliar symptoms.'
                  : 'Upload a leaf photo on the left or pick an Indian crop sample above to view diagnosis and spray guidance.'}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary Card */}
              <div className="surface-card rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{result.crop}</span>
                      <span>·</span>
                      <span className="font-mono">{result.scan_id}</span>
                    </div>
                    <h2 className="text-xl font-semibold text-slate-900 mt-1">
                      {result.predicted_class}
                    </h2>
                    {result.scientific_name && (
                      <p className="text-xs text-slate-500 italic mt-0.5">
                        {result.scientific_name}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        result.health_status === 'Healthy'
                          ? 'bg-emerald-50 text-emerald-700'
                          : result.health_status === 'Diseased'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {result.health_status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#eef0ec]">
                  <div>
                    <div className="text-[11px] text-slate-500">Confidence</div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5 font-mono">
                      {(result.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Severity</div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5">
                      {result.severity_level} ({result.severity_score}%)
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Lesion Area</div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5 font-mono">
                      {result.lesion_coverage_percent}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Chlorophyll Index</div>
                    <div className="text-sm font-semibold text-[#15803d] mt-0.5 font-mono">
                      {result.chlorophyll_index}
                    </div>
                  </div>
                </div>
              </div>

              {/* Image Comparison */}
              <div className="surface-card rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-800">
                    Lesion Detection View
                  </span>
                  <div className="inline-flex rounded-lg bg-[#f6f7f5] p-0.5 border border-[#e4e7e2] text-xs">
                    <button
                      onClick={() => setActiveTab('annotated')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        activeTab === 'annotated'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Marked Lesions
                    </button>
                    <button
                      onClick={() => setActiveTab('raw')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        activeTab === 'raw'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Original
                    </button>
                  </div>
                </div>

                <div className="rounded-lg overflow-hidden border border-[#e4e7e2] bg-slate-50 aspect-video flex items-center justify-center">
                  <img
                    src={getFullImageUrl(
                      activeTab === 'annotated'
                        ? result.annotated_image_url || result.image_url
                        : result.image_url
                    )}
                    alt="Analyzed leaf"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Treatment Guidance */}
              <div className="surface-card rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-[#15803d]" />
                    <h3 className="text-sm font-semibold text-slate-900">
                      Recommended Treatment
                    </h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      result.urgency === 'Critical'
                        ? 'bg-red-50 text-red-700'
                        : result.urgency === 'High'
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {result.urgency} Priority
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-[#fafbf9] p-3.5 rounded-lg border border-[#e4e7e2]">
                  {result.recommended_action}
                </p>

                {result.spray_chemical && result.spray_chemical !== 'None (Healthy Foliage)' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                      <div className="text-[11px] text-slate-500">Product / Active</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {result.spray_chemical}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                      <div className="text-[11px] text-slate-500">Dosage</div>
                      <div className="font-semibold text-[#15803d] mt-0.5">
                        {result.spray_dosage || 'As per label'}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#fafbf9] border border-[#e4e7e2]">
                      <div className="text-[11px] text-slate-500">Water Volume</div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {result.spray_volume || '500 L / ha'}
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef0ec]">
                  <Link
                    to="/history"
                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Saved to Scan History
                  </Link>

                  <Link
                    to="/spray-recommendations"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803d] hover:bg-[#166534] text-white text-xs font-medium transition-colors"
                  >
                    <span>Calculate Field Spray Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetectPage;
