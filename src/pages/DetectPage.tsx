import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  UploadCloud,
  FileImage,
  Scan,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Cpu,
  Layers,
  SprayCan,
  ShieldAlert,
  Info,
  Check,
  ArrowRight,
  BookmarkCheck,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { api, getFullImageUrl } from '../services/api';
import type { PredictionResponse } from '../types';

export const DetectPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState<string>('');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [savedNotification, setSavedNotification] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'annotated' | 'raw'>('annotated');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // File validation
  const validateAndSetFile = (file: File) => {
    setError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setError('Invalid file format. Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit. Please select a smaller image.');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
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

  // 1-Click sample evaluator
  const handleSelectSample = async (sampleKey: string) => {
    try {
      setError(null);
      setAnalyzing(true);
      setResult(null);
      setProcessingStage('Fetching botanical sample image...');
      
      const sampleNames: Record<string, string> = {
        healthy: 'Tomato Healthy Leaf Sample',
        early_blight: 'Tomato Early Blight Sample',
        late_blight: 'Tomato Late Blight Sample',
        bacterial_spot: 'Tomato Bacterial Spot Sample',
      };
      
      setProcessingStage('1/3: Running OpenCV CLAHE & Vegetative Masking (ExG)...');
      await new Promise((r) => setTimeout(r, 250));
      setProcessingStage('2/3: MobileNetV2 Depthwise Feature Extraction on Edge...');
      await new Promise((r) => setTimeout(r, 250));
      setProcessingStage('3/3: Synthesizing Precision Spraying Recommendation...');
      
      const data = await api.predictSample(sampleKey);
      setResult(data);
      setPreviewUrl(getFullImageUrl(data.image_url));
      setSelectedFile(null);
    } catch (err: any) {
      setError(err.message || 'Error processing demonstration sample leaf.');
    } finally {
      setAnalyzing(false);
      setProcessingStage('');
    }
  };

  // Run Real Prediction
  const handleAnalyze = async () => {
    if (!selectedFile) return;

    try {
      setError(null);
      setAnalyzing(true);
      setResult(null);
      
      setProcessingStage('1/4: Validating dimensions and color channels...');
      await new Promise((r) => setTimeout(r, 200));
      setProcessingStage('2/4: Computing OpenCV Excess Green (ExG) and lesion segmentation...');
      await new Promise((r) => setTimeout(r, 250));
      setProcessingStage('3/4: MobileNetV2 INT8 inference on Edge Node...');
      await new Promise((r) => setTimeout(r, 250));
      setProcessingStage('4/4: Generating precision spraying prescription and saving scan...');

      const data = await api.predictLeaf(selectedFile, notes);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please verify the image and try again.');
    } finally {
      setAnalyzing(false);
      setProcessingStage('');
    }
  };

  const handleSaveToHistory = () => {
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-forest-800/80">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            AI Crop Disease Detection
          </h1>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-agri-500/20 text-agri-300 border border-agri-500/30">
            Edge ML
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Upload an image of a crop leaf for real-time OpenCV lesion segmentation and MobileNetV2 classification.
        </p>
      </div>

      {/* 1-Click Evaluation Samples Bar */}
      <div className="p-4 rounded-2xl bg-forest-900/40 border border-forest-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-agri-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Quick 1-Click Demonstration Samples
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Instant test without uploading from disk
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => handleSelectSample('healthy')}
            disabled={analyzing}
            className="p-3 rounded-xl bg-forest-950/70 hover:bg-forest-800/80 border border-emerald-500/30 text-left transition-all hover:scale-[1.02] disabled:opacity-50 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 group-hover:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Tomato Healthy</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Vigorous chlorophyll</p>
          </button>

          <button
            onClick={() => handleSelectSample('early_blight')}
            disabled={analyzing}
            className="p-3 rounded-xl bg-forest-950/70 hover:bg-forest-800/80 border border-amber-500/30 text-left transition-all hover:scale-[1.02] disabled:opacity-50 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 group-hover:text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Tomato Early Blight</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Concentric target spots</p>
          </button>

          <button
            onClick={() => handleSelectSample('late_blight')}
            disabled={analyzing}
            className="p-3 rounded-xl bg-forest-950/70 hover:bg-forest-800/80 border border-red-500/30 text-left transition-all hover:scale-[1.02] disabled:opacity-50 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-400 group-hover:text-red-300">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Tomato Late Blight</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Water-soaked rotting</p>
          </button>

          <button
            onClick={() => handleSelectSample('bacterial_spot')}
            disabled={analyzing}
            className="p-3 rounded-xl bg-forest-950/70 hover:bg-forest-800/80 border border-orange-500/30 text-left transition-all hover:scale-[1.02] disabled:opacity-50 group"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-orange-400 group-hover:text-orange-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Bacterial Spot</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Small dark specks</p>
          </button>
        </div>
      </div>

      {/* Main Upload & Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload / Preview Area (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl p-6 agri-card">
            <h2 className="text-sm font-bold text-white mb-3">1. Upload Leaf Image</h2>

            {/* Drag & Drop Area */}
            {!previewUrl ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-forest-700/80 hover:border-agri-500 rounded-2xl p-8 text-center cursor-pointer transition-all hover:bg-forest-900/50 group"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-forest-800 border border-forest-700 flex items-center justify-center mx-auto mb-3 text-agri-400 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <div className="text-sm font-bold text-white mb-1">
                  Click or drag leaf photo here
                </div>
                <p className="text-xs text-slate-400">
                  Supports JPEG, PNG, WebP up to 10MB
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-agri-400 group-hover:text-agri-300">
                  <span>Browse files</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Image Preview Box */}
                <div className="relative rounded-2xl overflow-hidden border border-forest-700 bg-forest-950 aspect-square flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Leaf preview"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-2">
                    <button
                      onClick={handleRemoveImage}
                      disabled={analyzing}
                      className="px-2.5 py-1 rounded-lg bg-black/75 hover:bg-red-900/90 text-white text-[11px] font-semibold backdrop-blur-md border border-white/10 transition-colors"
                    >
                      Remove
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={analyzing}
                      className="px-2.5 py-1 rounded-lg bg-black/75 hover:bg-forest-800 text-white text-[11px] font-semibold backdrop-blur-md border border-white/10 transition-colors"
                    >
                      Replace
                    </button>
                  </div>
                </div>

                {selectedFile && (
                  <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                    <span className="truncate max-w-[200px]">{selectedFile.name}</span>
                    <span>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                  </div>
                )}

                {/* Optional Field Notes */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Field Observations (Optional):
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. North Plot Row 4, high humidity..."
                    className="w-full px-3 py-2 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-agri-400"
                  />
                </div>

                {/* Analyze Leaf Button */}
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing || !selectedFile}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-agri-600 to-agri-500 hover:from-agri-500 hover:to-agri-400 text-white font-bold text-sm shadow-lg shadow-agri-950/60 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Scan className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
                  <span>{analyzing ? 'Analyzing Leaf...' : 'Analyze Leaf with Edge AI'}</span>
                </button>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Processing Stage Indicator */}
            {analyzing && (
              <div className="mt-4 p-3 rounded-xl bg-forest-900/90 border border-agri-500/40 text-xs space-y-2">
                <div className="flex items-center justify-between text-emerald-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-agri-400 animate-spin" />
                    Edge Processing Pipeline
                  </span>
                  <span className="text-[10px] text-agri-400 font-mono">Jetson Nano</span>
                </div>
                <p className="text-[11px] text-slate-300 italic">{processingStage}</p>
                <div className="w-full h-1.5 rounded-full bg-forest-950 overflow-hidden">
                  <div className="h-full bg-agri-400 rounded-full animate-pulse w-3/4" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Diagnostic Results Panel (7 cols) */}
        <div className="lg:col-span-7">
          {!result ? (
            <div className="h-full min-h-[380px] rounded-2xl p-8 agri-card flex flex-col items-center justify-center text-center border-dashed">
              <div className="w-16 h-16 rounded-3xl bg-forest-900 border border-forest-800 flex items-center justify-center text-slate-500 mb-4">
                <FileImage className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-300 mb-1">
                Awaiting Leaf Analysis
              </h3>
              <p className="text-xs text-slate-400 max-w-sm">
                Select an image on the left or click any 1-Click Demonstration sample above to execute 
                real-time MobileNetV2 and OpenCV lesion segmentation.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Main Diagnostic Header Card */}
              <div className="rounded-2xl p-6 agri-card relative overflow-hidden">
                {/* Inference Mode Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-forest-800/80 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-forest-800 border border-forest-700 text-emerald-300 font-mono text-[11px]">
                      {result.scan_id}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(result.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-agri-500/20 text-agri-300 border border-agri-500/30 flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-agri-400" />
                    {result.inference_mode}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase font-bold text-slate-400">
                      {result.crop} Foliage
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                      {result.predicted_class}
                    </h2>
                    {result.scientific_name && (
                      <p className="text-xs text-emerald-400/90 italic font-mono mt-0.5">
                        {result.scientific_name}
                      </p>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="flex sm:flex-col items-center sm:items-end gap-2">
                    <span className={`px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider ${
                      result.health_status === 'Healthy'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : result.health_status === 'Diseased'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}>
                      {result.health_status}
                    </span>
                    <div className="text-xs font-mono text-slate-300">
                      Confidence: <strong className="text-white">{(result.confidence * 100).toFixed(1)}%</strong>
                    </div>
                  </div>
                </div>

                {/* Metrics Pill Grid */}
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-forest-800/80">
                  <div className="p-2.5 rounded-xl bg-forest-950/60 border border-forest-800">
                    <div className="text-[10px] text-slate-400 uppercase">Severity Level</div>
                    <div className={`text-sm font-bold mt-0.5 ${
                      result.severity_level === 'Severe' ? 'text-red-400' :
                      result.severity_level === 'Moderate' ? 'text-amber-400' :
                      result.severity_level === 'Mild' ? 'text-yellow-400' : 'text-emerald-400'
                    }`}>
                      {result.severity_level} ({result.severity_score}%)
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-forest-950/60 border border-forest-800">
                    <div className="text-[10px] text-slate-400 uppercase">Lesion Coverage</div>
                    <div className="text-sm font-bold text-white mt-0.5">
                      {result.lesion_coverage_percent}%
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-forest-950/60 border border-forest-800">
                    <div className="text-[10px] text-slate-400 uppercase">Chlorophyll Vigor</div>
                    <div className="text-sm font-bold text-emerald-400 mt-0.5">
                      {result.chlorophyll_index}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-forest-950/60 border border-forest-800">
                    <div className="text-[10px] text-slate-400 uppercase">Edge Latency</div>
                    <div className="text-sm font-bold text-sky-400 mt-0.5">
                      {result.inference_time_ms} ms
                    </div>
                  </div>
                </div>
              </div>

              {/* Image Visualizer: Raw vs OpenCV Annotated Overlay */}
              <div className="rounded-2xl p-5 agri-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-agri-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Computer Vision Inspection
                    </span>
                  </div>

                  <div className="flex items-center rounded-lg bg-forest-950 p-1 border border-forest-800 text-xs">
                    <button
                      onClick={() => setActiveTab('annotated')}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        activeTab === 'annotated'
                          ? 'bg-agri-600 text-white font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      OpenCV Annotations
                    </button>
                    <button
                      onClick={() => setActiveTab('raw')}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        activeTab === 'raw'
                          ? 'bg-agri-600 text-white font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Original Leaf
                    </button>
                  </div>
                </div>

                <div className="rounded-xl overflow-hidden border border-forest-700 bg-forest-950 aspect-video flex items-center justify-center relative">
                  <img
                    src={getFullImageUrl(
                      activeTab === 'annotated'
                        ? (result.annotated_image_url || result.image_url)
                        : result.image_url
                    )}
                    alt="Analyzed leaf view"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-sm border border-white/10 text-[10px] text-emerald-300 font-mono">
                    {activeTab === 'annotated'
                      ? 'Red Box: Necrotic Clusters | Yellow Outline: Lesion Contour'
                      : 'RGB 24-bit Raw Image'}
                  </div>
                </div>
              </div>

              {/* Precision Spraying & Recommendation Card */}
              <div className="rounded-2xl p-6 bg-gradient-to-br from-forest-900 to-forest-950 border border-agri-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-agri-500/20 border border-agri-500/40 flex items-center justify-center text-agri-400">
                      <SprayCan className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Precision Spraying Recommendation
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Actionable agronomist prescription based on detected pathogen
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                    result.urgency === 'Critical' ? 'bg-red-500/30 text-red-200 border border-red-500/50' :
                    result.urgency === 'High' ? 'bg-amber-500/30 text-amber-200 border border-amber-500/50' :
                    result.urgency === 'Medium' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
                    'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}>
                    Urgency: {result.urgency}
                  </span>
                </div>

                <p className="text-xs text-slate-200 leading-relaxed bg-forest-950/70 p-3.5 rounded-xl border border-forest-800">
                  {result.recommended_action}
                </p>

                {result.spray_chemical && result.spray_chemical !== 'None (Healthy Foliage)' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                    <div className="p-2.5 rounded-lg bg-forest-950/80 border border-forest-800">
                      <span className="text-[10px] text-slate-400 uppercase">Chemical Fungicide</span>
                      <div className="font-semibold text-white mt-0.5 truncate" title={result.spray_chemical}>
                        {result.spray_chemical}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-forest-950/80 border border-forest-800">
                      <span className="text-[10px] text-slate-400 uppercase">Recommended Dosage</span>
                      <div className="font-semibold text-emerald-400 mt-0.5">
                        {result.spray_dosage || '2.0 L/ha'}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-forest-950/80 border border-forest-800">
                      <span className="text-[10px] text-slate-400 uppercase">Water Carrier Volume</span>
                      <div className="font-semibold text-sky-400 mt-0.5">
                        {result.spray_volume || '400 L/ha'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSaveToHistory}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-800 hover:bg-forest-750 text-white text-xs font-semibold border border-forest-700 transition-colors"
                    >
                      <BookmarkCheck className="w-3.5 h-3.5 text-agri-400" />
                      <span>{savedNotification ? 'Saved to Database!' : 'Record Confirmed'}</span>
                    </button>

                    <Link
                      to="/history"
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      <span>View in Scan History</span>
                    </Link>
                  </div>

                  <Link
                    to="/spray-recommendations"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-agri-500 hover:bg-agri-400 text-white text-xs font-bold transition-transform hover:scale-105"
                  >
                    <span>Generate Field Variable-Rate Plan</span>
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
