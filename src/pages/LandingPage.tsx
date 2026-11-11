import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Scan,
  Cpu,
  Cloud,
  SprayCan,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Zap,
  Activity,
  Layers,
  TrendingDown,
  BarChart3,
  Server,
  Leaf
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-16 py-4">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-3xl agri-card border border-agri-500/30 p-8 sm:p-12 lg:p-16 shadow-2xl">
        {/* Ambient background glows */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-agri-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-agri-500/20 border border-agri-500/40 text-agri-300 text-xs font-semibold mb-6">
            <span className="flex h-2 w-2 rounded-full bg-agri-400 animate-pulse" />
            Hybrid Edge–Cloud Precision Agriculture Platform
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] mb-6">
            Autonomous <span className="text-transparent bg-clip-text bg-gradient-to-r from-agri-400 via-emerald-300 to-mint-400">Crop Disease Detection</span> & Precision Spraying.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed mb-8">
            Empowering modern agriculture with on-device <strong>MobileNetV2 CNN</strong> edge inference 
            on NVIDIA Jetson & Raspberry Pi. Detect foliar pathogens in under 50ms, synthesize 
            variable-rate chemical prescriptions, and synchronize field telemetry with AWS Cloud.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/detect"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-agri-600 via-agri-500 to-emerald-500 hover:from-agri-500 hover:to-emerald-400 text-white font-semibold text-sm shadow-lg shadow-agri-950/60 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Scan className="w-4 h-4" />
              <span>Try Leaf Disease Detection</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-forest-900/90 hover:bg-forest-850 text-emerald-300 hover:text-white border border-forest-700/80 font-semibold text-sm transition-all"
            >
              <Activity className="w-4 h-4 text-agri-400" />
              <span>Open Farmer Dashboard</span>
            </Link>

            <Link
              to="/methodology"
              className="inline-flex items-center gap-2 px-4 py-3.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>View Technical Architecture</span>
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-12 pt-8 border-t border-forest-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">96.8%</div>
              <div className="text-xs text-emerald-400/80 mt-1">MobileNetV2 Accuracy</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-agri-400">42ms</div>
              <div className="text-xs text-emerald-400/80 mt-1">Jetson Edge Latency</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">-28.5%</div>
              <div className="text-xs text-emerald-400/80 mt-1">Chemical Savings (VRS)</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-sky-400">100%</div>
              <div className="text-xs text-slate-400 mt-1">Offline Edge Autonomy</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Problem vs Solution Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* The Problem */}
        <div className="rounded-2xl p-8 bg-forest-900/40 border border-red-500/20 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6">
            <ShieldAlert className="w-5 h-5 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-3">
            The Agricultural Challenge: Manual Inspection & Chemical Overuse
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6">
            Phytopathogens cause an estimated 20% to 40% loss in global crop yield annually. 
            Traditional farming still relies on delayed, manual scouting.
          </p>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0" />
              <span><strong>Subjective & Slow:</strong> Manual visual scouting covers less than 5% of fields and misses early microscopic lesions.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0" />
              <span><strong>Blanket Chemical Overuse:</strong> Farmers spray entire fields uniformly, driving up chemical costs and causing fungicide resistance.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0" />
              <span><strong>Cloud Connectivity Bottleneck:</strong> Remote farms lack high-bandwidth internet to stream high-res video to centralized cloud servers.</span>
            </li>
          </ul>
        </div>

        {/* The Solution */}
        <div className="rounded-2xl p-8 bg-forest-900/40 border border-agri-500/30 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-agri-500/10 border border-agri-500/30 flex items-center justify-center mb-6">
            <Zap className="w-5 h-5 text-agri-400" />
          </div>
          <h2 className="text-xl font-bold text-white mb-3">
            The Solution: Hybrid Edge AI & Precision Variable-Rate Spraying
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-6">
            AgriShield AI splits computation between local edge hardware (Jetson / Raspberry Pi) 
            and cloud storage to achieve instant diagnosis and targeted treatment.
          </p>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-agri-400 mt-0.5 flex-shrink-0" />
              <span><strong>Sub-50ms Edge Inference:</strong> MobileNetV2 runs locally on tractor or drone pods without requiring internet access.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-agri-400 mt-0.5 flex-shrink-0" />
              <span><strong>OpenCV Lesion Segmentation:</strong> Color space transformations (ExG, LAB) quantify exact necrotic lesion coverage.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-agri-400 mt-0.5 flex-shrink-0" />
              <span><strong>Variable-Rate Prescriptions:</strong> Calculates targeted active ingredients (e.g. Chlorothalonil vs Metalaxyl-M) and nozzle parameters.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 3. End-to-End Workflow & Architecture Stepper */}
      <section className="rounded-2xl p-8 sm:p-10 bg-forest-900/60 border border-forest-800/80">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-agri-400">
            System Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            How Edge Inference & Cloud Intelligence Work Together
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-2">
            A real-time hybrid pipeline connecting field cameras, edge micro-controllers, 
            prescriptive spraying algorithms, and AWS telemetry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="rounded-xl p-5 bg-forest-950/80 border border-forest-800 text-center relative group hover:border-agri-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-forest-800/80 border border-agri-500/30 flex items-center justify-center mx-auto mb-4 text-agri-400 group-hover:scale-110 transition-transform">
              <Scan className="w-6 h-6" />
            </div>
            <div className="text-xs font-bold text-emerald-400 mb-1">STAGE 1</div>
            <h3 className="text-sm font-bold text-white mb-2">1. Image Acquisition & Preprocessing</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Edge camera captures leaf. OpenCV applies CLAHE contrast enhancement, isolates leaf via Excess Green (ExG), and resizes to 224x224.
            </p>
          </div>

          {/* Step 2 */}
          <div className="rounded-xl p-5 bg-forest-950/80 border border-forest-800 text-center relative group hover:border-agri-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-forest-800/80 border border-agri-500/30 flex items-center justify-center mx-auto mb-4 text-agri-400 group-hover:scale-110 transition-transform">
              <Cpu className="w-6 h-6" />
            </div>
            <div className="text-xs font-bold text-emerald-400 mb-1">STAGE 2</div>
            <h3 className="text-sm font-bold text-white mb-2">2. MobileNetV2 Edge Inference</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              INT8 quantized CNN extracts depthwise separable features on Jetson/RPi in 42ms. Softmax calculates pathogen probabilities.
            </p>
          </div>

          {/* Step 3 */}
          <div className="rounded-xl p-5 bg-forest-950/80 border border-forest-800 text-center relative group hover:border-agri-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-forest-800/80 border border-agri-500/30 flex items-center justify-center mx-auto mb-4 text-agri-400 group-hover:scale-110 transition-transform">
              <SprayCan className="w-6 h-6" />
            </div>
            <div className="text-xs font-bold text-emerald-400 mb-1">STAGE 3</div>
            <h3 className="text-sm font-bold text-white mb-2">3. Precision Spraying Decision</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Agronomic decision engine links disease severity to variable chemical dosages, carrier water volume, nozzle pressure, and safety PHI.
            </p>
          </div>

          {/* Step 4 */}
          <div className="rounded-xl p-5 bg-forest-950/80 border border-forest-800 text-center relative group hover:border-agri-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-forest-800/80 border border-agri-500/30 flex items-center justify-center mx-auto mb-4 text-agri-400 group-hover:scale-110 transition-transform">
              <Cloud className="w-6 h-6" />
            </div>
            <div className="text-xs font-bold text-emerald-400 mb-1">STAGE 4</div>
            <h3 className="text-sm font-bold text-white mb-2">4. AWS Cloud Telemetry & Sync</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Metadata, severity heatmaps, and telemetry sync asynchronously to AWS S3 & DynamoDB when tractor/drone reconnects to gateway.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Supported Crops & Pathogens */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-agri-400">
              Diagnostic Coverage
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Supported Agricultural Crops & Diseases
            </h2>
          </div>
          <Link
            to="/diseases"
            className="text-xs font-semibold text-agri-400 hover:text-agri-300 flex items-center gap-1"
          >
            Explore Complete Knowledge Library <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Tomato */}
          <div className="rounded-2xl p-5 bg-forest-900/50 border border-forest-800/80 hover:border-agri-500/40 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-white">Tomato (Solanum)</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                4 Classes
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> Healthy Leaf
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" /> Early Blight (Alternaria)
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" /> Late Blight (Phytophthora)
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" /> Bacterial Spot (Xanthomonas)
              </li>
            </ul>
          </div>

          {/* Card 2: Potato */}
          <div className="rounded-2xl p-5 bg-forest-900/50 border border-forest-800/80 hover:border-agri-500/40 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-white">Potato (Solanum)</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                3 Classes
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> Healthy Leaf
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" /> Early Blight (Alternaria solani)
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" /> Late Blight (P. infestans)
              </li>
            </ul>
          </div>

          {/* Card 3: Bell Pepper */}
          <div className="rounded-2xl p-5 bg-forest-900/50 border border-forest-800/80 hover:border-agri-500/40 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-white">Pepper (Capsicum)</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                2 Classes
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> Healthy Leaf
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" /> Bacterial Spot (X. euvesicatoria)
              </li>
            </ul>
          </div>

          {/* Card 4: Corn */}
          <div className="rounded-2xl p-5 bg-forest-900/50 border border-forest-800/80 hover:border-agri-500/40 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-white">Corn (Zea Mays)</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                2 Classes
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> Healthy Leaf
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" /> Common Rust (Puccinia sorghi)
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. CTA Strip */}
      <section className="rounded-3xl p-8 sm:p-10 bg-gradient-to-r from-forest-900 via-forest-850 to-agri-950 border border-agri-500/30 text-center relative overflow-hidden">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
          Ready for Real-Time Agricultural Disease Screening?
        </h2>
        <p className="text-slate-300 text-xs sm:text-sm max-w-xl mx-auto mb-6">
          Upload leaf images, test instant edge inference with OpenCV computer vision annotations, 
          and review precision Variable-Rate Spraying prescriptions.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/detect"
            className="px-6 py-3 rounded-xl bg-agri-500 hover:bg-agri-400 text-white font-semibold text-sm shadow-lg shadow-agri-950 transition-all hover:scale-105"
          >
            Launch Disease Detection Engine
          </Link>
          <Link
            to="/spray-recommendations"
            className="px-6 py-3 rounded-xl bg-forest-800 hover:bg-forest-750 text-emerald-300 border border-forest-600 font-semibold text-sm transition-all"
          >
            Generate Spraying Plan
          </Link>
        </div>
      </section>
    </div>
  );
};
export default LandingPage;
