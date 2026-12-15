//Helo 

import { auth, db, realtimeDb } from "../firebase";

import { ref, onValue } from "firebase/database";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
} from "firebase/auth";

import { doc, setDoc, getDoc } from "firebase/firestore";

import React, { useState, useEffect, type ReactNode } from "react";

import {
  Leaf, Droplets, Thermometer, Battery,
  Wifi, Bell, Settings, MapPin, Activity, Camera, BarChart2,
  ArrowLeft, Home, AlertTriangle, CheckCircle, XCircle, Info,
  Power, RefreshCw, Upload, Eye, EyeOff, Lock, User, Signal,
  Cpu, TrendingUp, Sprout, Beaker, Flame, ChevronRight, Zap,
  Shield, Layers, ScanLine, Phone, Star, Clock,
  MessageCircle, Send, X, CloudRain, Wind, Sun, Globe,
  ChevronUp, Leaf as LeafIcon, Bot, Gauge
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

// ─── Types ───────────────────────────────────────────────────────────────────
type Screen = "landing" | "auth" | "dashboard" | "scan" | "irrigation" | "analytics" | "alerts" | "location" | "device" | "settings" | "e20";

// ─── Data ────────────────────────────────────────────────────────────────────
const weeklyData = [
  { day: "Mon", temp: 30, humidity: 72, sucrose: 11.8, yield: 78 },
  { day: "Tue", temp: 32, humidity: 75, sucrose: 12.1, yield: 80 },
  { day: "Wed", temp: 31, humidity: 70, sucrose: 12.0, yield: 79 },
  { day: "Thu", temp: 33, humidity: 78, sucrose: 12.3, yield: 81 },
  { day: "Fri", temp: 34, humidity: 80, sucrose: 12.4, yield: 82 },
  { day: "Sat", temp: 32, humidity: 76, sucrose: 12.5, yield: 83 },
  { day: "Sun", temp: 31, humidity: 74, sucrose: 12.4, yield: 82 },
];

const alertsData = [
  { id: 1, type: "critical", title: "Red Rot Detected", desc: "Zone B · Block 3 shows Red Rot symptoms. Isolate immediately.", time: "2m ago", read: false },
  { id: 2, type: "warning", title: "Low Soil Moisture", desc: "Zone A soil moisture dropped below 40% threshold.", time: "15m ago", read: false },
  { id: 3, type: "info", title: "Irrigation Complete", desc: "Zone C drip cycle completed. 2,400 L dispensed.", time: "1h ago", read: true },
  { id: 4, type: "warning", title: "Battery Critical — SN-07", desc: "Sensor node SN-07 battery at 18%. Replace soon.", time: "2h ago", read: true },
  { id: 5, type: "success", title: "Crop Health Improved", desc: "Overall crop health score improved to 84/100.", time: "3h ago", read: true },
  { id: 6, type: "info", title: "Weather Advisory", desc: "Light rain expected tonight. Adjust irrigation schedule.", time: "5h ago", read: true },
];

const devicesData = [
  { name: "ESP32 Master", id: "MC-01", status: "online", battery: 92, signal: -38, temp: 32, lastSync: "30s ago", uptime: "12d 4h" },
  { name: "Sensor Node SN-01", id: "SN-01", status: "online", battery: 87, signal: -42, temp: 31, lastSync: "1m ago", uptime: "12d 4h" },
  { name: "Sensor Node SN-02", id: "SN-02", status: "online", battery: 74, signal: -51, temp: 32, lastSync: "1m ago", uptime: "12d 4h" },
  { name: "Sensor Node SN-07", id: "SN-07", status: "warning", battery: 18, signal: -68, temp: 33, lastSync: "5m ago", uptime: "12d 4h" },
  { name: "Drip Controller DC-01", id: "DC-01", status: "online", battery: 100, signal: -45, temp: 29, lastSync: "30s ago", uptime: "8d 2h" },
];

const zones = [
  { id: "A", name: "Zone A", area: "2.4 ha", crop: "CO-86032", moisture: 64, pump: true, drip: 85 },
  { id: "B", name: "Zone B", area: "1.8 ha", crop: "CO-98014", moisture: 48, pump: false, drip: 0 },
  { id: "C", name: "Zone C", area: "3.1 ha", crop: "CO-86032", moisture: 71, pump: true, drip: 60 },
  { id: "D", name: "Zone D", area: "1.5 ha", crop: "CO-06030", moisture: 55, pump: false, drip: 0 },
];

const weatherData = {
  temp: 32, feelsLike: 35, humidity: 78, rainChance: 25, wind: 12, uv: 7,
  condition: "Partly Cloudy",
  forecast: [
    { day: "Today", high: 34, low: 26, rain: 25, type: "sun" },
    { day: "Tue", high: 31, low: 24, rain: 40, type: "cloud" },
    { day: "Wed", high: 28, low: 22, rain: 75, type: "rain" },
    { day: "Thu", high: 33, low: 25, rain: 15, type: "sun" },
    { day: "Fri", high: 35, low: 27, rain: 10, type: "sun" },
  ],
};

const e20Data = {
  ethanol: 82.3, sucrose: 12.4, waterSaved: 42, co2Reduced: 2.8,
  monthlyEthanol: 724, missionProgress: 67, farmHa: 8.8, daysToHarvest: 22,
  totalYield: 132, sugarRecovery: 94, energySaved: 18.4,
};

const botResponses: Record<string, string> = {
  irrigat: "Based on current soil moisture (64%) and weather forecast, I recommend irrigating Zone A tonight at 6 AM for 45 minutes. This will optimize moisture before the expected warm spell.",
  disease: "Your crop health score is 84/100. No critical diseases detected. Red Rot risk is low (12% confidence). Continue monitoring Zone B weekly.",
  sucrose: "Current sucrose level is 12.4% — above the E20 threshold of 11.5%. Expected to peak at 13.1% in 18–22 days. Optimal harvest window approaching.",
  ethanol: "Estimated yield is 82.3 L/tonne, exceeding the E20 mandate of 80 L/t. Your 8.8 ha farm is projected to contribute ~724 L of ethanol this month.",
  weather: "Today: 32°C, partly cloudy, 25% rain chance. Heavy rain expected Wednesday (75%). Recommend completing Zone C irrigation before Wednesday.",
  fertil: "Based on N-P-K sensor readings and nutrient deficiency detected (68% confidence), apply 40 kg/ha urea + 20 kg/ha potash within 7 days for optimal sucrose synthesis.",
  harvest: "Optimal harvest window: 18–22 days from today. Sucrose is trending upward. Delay harvesting will maximize ethanol yield for E20 compliance.",
  default: "I can help with irrigation scheduling, disease detection, sucrose optimization, ethanol yield, weather advice, and fertilizer recommendations. What would you like to know?",
};

const initMessages: { role: "ai" | "user"; text: string }[] = [
  {
    role: "ai",
    text: "Hello Rajesh! I'm your SmartCane AI assistant 🌱. Ask me about irrigation, crop health, sucrose levels, ethanol yield, weather, or fertilizer recommendations."
  }
];

// ─── Keyframes ───────────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    * { font-family: 'Outfit', sans-serif; }
    .mono { font-family: 'JetBrains Mono', monospace; }
    @keyframes floatUp {
      0% { transform: translateY(100vh) scale(0); opacity: 0; }
      10% { opacity: 0.6; }
      90% { opacity: 0.3; }
      100% { transform: translateY(-20px) scale(1.5); opacity: 0; }
    }
    @keyframes pulseGlow {
      0%, 100% { box-shadow: 0 0 20px rgba(16,185,129,0.4), 0 0 40px rgba(16,185,129,0.2); }
      50% { box-shadow: 0 0 40px rgba(16,185,129,0.7), 0 0 80px rgba(16,185,129,0.4); }
    }
    @keyframes scanLine {
      0% { top: 0%; }
      100% { top: 100%; }
    }
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
    @keyframes fadeSlideUp {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes rotateSlow {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    @keyframes landingDrift {
      0%, 100% { transform: scale(1.05) translateX(0) translateY(0); }
      25% { transform: scale(1.08) translateX(-10px) translateY(-8px); }
      50% { transform: scale(1.06) translateX(8px) translateY(-5px); }
      75% { transform: scale(1.09) translateX(-5px) translateY(10px); }
    }
    .particle { animation: floatUp linear infinite; }
    .pulse-glow { animation: pulseGlow 2s ease-in-out infinite; }
    .scan-line { animation: scanLine 2s linear infinite; }
    .fade-slide { animation: fadeSlideUp 0.6s ease forwards; }
    .spin-slow { animation: rotateSlow 8s linear infinite; }
    .blink { animation: blink 1.5s ease-in-out infinite; }
    .landing-drift { animation: landingDrift 12s ease-in-out infinite; }
    ::-webkit-scrollbar { width: 0; }
    .glass {
      backdrop-filter: blur(16px);
      background: rgba(16, 185, 129, 0.06);
      border: 1px solid rgba(52, 211, 153, 0.15);
    }
    .glass-dark {
      backdrop-filter: blur(20px);
      background: rgba(3, 11, 4, 0.75);
      border: 1px solid rgba(52, 211, 153, 0.12);
    }
    .emerald-gradient {
      background: linear-gradient(135deg, #10b981 0%, #059669 50%, #065f46 100%);
    }
    .text-gradient {
      background: linear-gradient(135deg, #34d399, #10b981, #6ee7b7);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  `}</style>
);

// ─── UI Primitives ────────────────────────────────────────────────────────────
function GlassCard({ children, className = "", onClick, style }: { children: ReactNode; className?: string; onClick?: () => void; style?: React.CSSProperties }) {
  return (
    <div
      onClick={onClick}
      className={`glass rounded-2xl ${onClick ? "cursor-pointer active:scale-[0.97] transition-all duration-150" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

function CircularGauge({
  value, max, label, unit, color = "#10b981", size = 88,
}: { value: number; max: number; label: string; unit: string; color?: string; size?: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / max) * circ;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(52,211,153,0.1)" strokeWidth="7" />
        <circle
          cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 40 40)"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)", filter: `drop-shadow(0 0 8px ${color}90)` }}
        />
        <text x="40" y="37" textAnchor="middle" fill="#e2f5e8" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace">{value}</text>
        <text x="40" y="51" textAnchor="middle" fill="rgba(110,231,183,0.7)" fontSize="7" fontFamily="Outfit, sans-serif">{unit}</text>
      </svg>
      <span className="text-[10px] text-emerald-300/60 text-center leading-tight">{label}</span>
    </div>
  );
}

function ProgressBar({ value, max = 100, color = "#10b981", label, showValue = true }: { value: number; max?: number; color?: string; label?: string; showValue?: boolean }) {
  const pct = (value / max) * 100;
  return (
    <div className="space-y-1">
      {(label || showValue) && (
        <div className="flex justify-between items-center">
          {label && <span className="text-xs text-emerald-300/60">{label}</span>}
          {showValue && <span className="mono text-xs text-emerald-300 font-medium">{value}{max === 100 ? "%" : `/${max}`}</span>}
        </div>
      )}
      <div className="h-1.5 rounded-full bg-emerald-900/40 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}60` }}
        />
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: "online" | "warning" | "offline" }) {
  const colors = { online: "#10b981", warning: "#f59e0b", offline: "#f43f5e" };
  return (
    <div className="relative">
      <div className="w-2.5 h-2.5 rounded-full" style={{ background: colors[status] }} />
      {status === "online" && (
        <div className="absolute inset-0 w-2.5 h-2.5 rounded-full animate-ping" style={{ background: colors[status], opacity: 0.5 }} />
      )}
    </div>
  );
}

function AlertIcon({ type }: { type: string }) {
  if (type === "critical") return <XCircle size={16} className="text-red-400" />;
  if (type === "warning") return <AlertTriangle size={16} className="text-amber-400" />;
  if (type === "success") return <CheckCircle size={16} className="text-emerald-400" />;
  return <Info size={16} className="text-sky-400" />;
}

function BackHeader({ title, onBack, rightEl }: { title: string; onBack: () => void; rightEl?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 pt-4 pb-3">
      <button onClick={onBack} className="w-9 h-9 rounded-xl glass flex items-center justify-center active:scale-90 transition-transform">
        <ArrowLeft size={18} className="text-emerald-400" />
      </button>
      <span className="text-base font-semibold text-white">{title}</span>
      <div className="w-9">{rightEl}</div>
    </div>
  );
}

// ─── Weather Widget ───────────────────────────────────────────────────────────
function WeatherIcon({ type, size = 14 }: { type: string; size?: number }) {
  if (type === "rain") return <CloudRain size={size} className="text-sky-400" />;
  if (type === "cloud") return <Wind size={size} className="text-slate-400" />;
  return <Sun size={size} className="text-amber-400" />;
}

function WeatherWidget({ navigate }: { navigate: (s: Screen) => void }) {
  const w = weatherData;
  return (
    <div className="px-4 mt-3">
      <GlassCard className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-[10px] text-emerald-400/50 uppercase tracking-wider">Weather · CMR Lakeside Campus</div>
            <div className="flex items-end gap-2 mt-0.5">
              <span className="text-3xl font-black text-white mono">{w.temp}°</span>
              <span className="text-sm text-emerald-400/60 mb-1">{w.condition}</span>
            </div>
          </div>
          <Sun size={36} className="text-amber-400 opacity-80" style={{ filter: "drop-shadow(0 0 10px rgba(245,158,11,0.5))" }} />
        </div>

        {/* Stats row */}
        <div className="flex gap-3 mb-3">
          {[
            { icon: Droplets, label: "Humidity", val: `${w.humidity}%`, color: "text-sky-400" },
            { icon: CloudRain, label: "Rain", val: `${w.rainChance}%`, color: "text-blue-400" },
            { icon: Wind, label: "Wind", val: `${w.wind} km/h`, color: "text-slate-400" },
          ].map(({ icon: Icon, label, val, color }) => (
            <div key={label} className="flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl" style={{ background: "rgba(52,211,153,0.05)" }}>
              <Icon size={12} className={color} />
              <span className={`text-xs font-semibold mono ${color}`}>{val}</span>
              <span className="text-[9px] text-emerald-400/40">{label}</span>
            </div>
          ))}
        </div>

        {/* 5-day forecast */}
        <div className="flex gap-1.5 pt-2 border-t border-emerald-800/30">
          {w.forecast.map((f) => (
            <div key={f.day} className="flex-1 flex flex-col items-center gap-0.5">
              <span className="text-[9px] text-emerald-400/50">{f.day}</span>
              <WeatherIcon type={f.type} size={12} />
              <span className="text-[9px] font-semibold text-white mono">{f.high}°</span>
              <span className="text-[8px] text-emerald-400/40 mono">{f.low}°</span>
            </div>
          ))}
        </div>

        {w.rainChance > 50 && (
          <div className="mt-2 px-2 py-1.5 rounded-lg flex items-center gap-2" style={{ background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.15)" }}>
            <CloudRain size={11} className="text-sky-400" />
            <span className="text-[10px] text-sky-300">Heavy rain Wed — adjust irrigation schedule</span>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

// ─── AI Recommendation Card ───────────────────────────────────────────────────
function AIRecommCard({ navigate }: { navigate: (s: Screen) => void }) {
  return (
    <div className="px-4 mt-3">
      <div className="rounded-2xl p-4 relative overflow-hidden" style={{
        background: "linear-gradient(135deg, rgba(16,185,129,0.18) 0%, rgba(5,150,105,0.12) 50%, rgba(52,211,153,0.08) 100%)",
        border: "1px solid rgba(52,211,153,0.25)"
      }}>
        {/* Glow orb */}
        <div className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none" style={{
          background: "radial-gradient(circle, rgba(52,211,153,0.2) 0%, transparent 70%)"
        }} />

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl emerald-gradient flex items-center justify-center shrink-0" style={{ boxShadow: "0 0 16px rgba(16,185,129,0.5)" }}>
            <Leaf size={16} className="text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-emerald-300/60 uppercase tracking-wider">Today's AI Recommendation</span>
              <div className="px-1.5 py-0.5 rounded-full text-[8px] font-bold" style={{ background: "rgba(52,211,153,0.15)", color: "#34d399" }}>94% confidence</div>
            </div>
            <p className="text-sm font-semibold text-white mt-1 leading-snug">
              Irrigate Zone A at 6:00 AM — soil moisture dropping to 58% by morning
            </p>
            <p className="text-[11px] text-emerald-300/60 mt-0.5 leading-relaxed">
              Weather: Warm day ahead (34°C). Early irrigation prevents water stress before peak heat.
            </p>
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <button onClick={() => navigate("irrigation")} className="flex-1 py-2 rounded-xl text-xs font-semibold text-white emerald-gradient active:scale-95 transition-transform">
            Open Irrigation
          </button>
          <button className="px-3 py-2 rounded-xl text-xs font-semibold text-emerald-400 active:scale-95 transition-transform" style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.2)" }}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Screen: Landing ──────────────────────────────────────────────────────────
function LandingScreen({ onStart }: { onStart: () => void }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick(v => v + 1), 50);
    return () => clearInterval(t);
  }, []);

  const particles = Array.from({ length: 18 }, (_, i) => ({
    left: `${(i * 17 + 5) % 95}%`,
    size: 2 + (i % 4),
    delay: `${(i * 0.7) % 6}s`,
    duration: `${6 + (i % 5)}s`,
    opacity: 0.3 + (i % 3) * 0.15,
  }));

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col">
      {/* Background layers */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1606707761700-86b58f251a01?w=800&h=1200&fit=crop&auto=format&q=80"
          alt="Green sugarcane field"
          className="w-full h-full object-cover landing-drift"
        />
        <div className="absolute inset-0" style={{
          background: "linear-gradient(180deg, rgba(3,11,4,0.85) 0%, rgba(3,11,4,0.5) 40%, rgba(3,11,4,0.7) 70%, rgba(3,11,4,0.95) 100%)"
        }} />
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse at 30% 20%, rgba(16,185,129,0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(5,150,105,0.12) 0%, transparent 50%)"
        }} />
      </div>

      {/* Floating particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="particle absolute rounded-full"
          style={{
            left: p.left, bottom: "-10px",
            width: p.size, height: p.size,
            background: `rgba(52,211,153,${p.opacity})`,
            animationDelay: p.delay,
            animationDuration: p.duration,
            boxShadow: `0 0 ${p.size * 2}px rgba(52,211,153,0.5)`
          }}
        />
      ))}

      {/* Floating IoT data badges */}
      <div className="absolute top-28 right-4 glass-dark rounded-xl px-3 py-2 fade-slide" style={{ animationDelay: "0.8s" }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 blink" />
          <span className="text-[10px] text-emerald-300 mono">32°C · 78% RH</span>
        </div>
        <div className="text-[9px] text-emerald-500/70 mt-0.5">Field Sensors Active</div>
      </div>

      <div className="absolute top-52 left-4 glass-dark rounded-xl px-3 py-2 fade-slide" style={{ animationDelay: "1.2s" }}>
        <div className="flex items-center gap-2">
          <Sprout size={10} className="text-emerald-400" />
          <span className="text-[10px] text-emerald-300 mono">Score: 84/100</span>
        </div>
        <div className="text-[9px] text-emerald-500/70 mt-0.5">AI Crop Health</div>
      </div>

      <div className="absolute top-72 right-5 glass-dark rounded-xl px-3 py-2 fade-slide" style={{ animationDelay: "1.6s" }}>
        <div className="flex items-center gap-2">
          <Droplets size={10} className="text-sky-400" />
          <span className="text-[10px] text-sky-300 mono">Drip: Active</span>
        </div>
        <div className="text-[9px] text-emerald-500/70 mt-0.5">Smart Irrigation</div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col flex-1 px-6">
        {/* Logo */}
        <div className="mt-14 flex items-center gap-3 fade-slide">
          <div className="w-12 h-12 rounded-2xl emerald-gradient flex items-center justify-center pulse-glow">
            <Leaf size={24} className="text-white" />
          </div>
          <div>
            <div className="text-[11px] text-emerald-400/70 tracking-widest uppercase mono">India E20 Mission</div>
            <div className="text-xl font-black text-white tracking-tight">SmartCane E20</div>
          </div>
        </div>

        {/* Hero text */}
        <div className="mt-auto mb-8">
          <div className="fade-slide" style={{ animationDelay: "0.3s" }}>
            <h1 className="text-4xl font-black text-white leading-tight">
              Precision
              <br />
              <span className="text-gradient">Agriculture</span>
              <br />
              for India's
              <br />
              <span className="text-gradient">Ethanol Future</span>
            </h1>
          </div>

          <p className="mt-4 text-sm text-emerald-200/60 leading-relaxed fade-slide" style={{ animationDelay: "0.5s" }}>
            AI-powered IoT platform for smart sugarcane farming. Monitor, analyze, and optimize your yield for E20 ethanol production.
          </p>

          {/* Stats */}
          <div className="flex gap-3 mt-6 fade-slide" style={{ animationDelay: "0.7s" }}>
            {[["500+", "Farms"], ["98%", "Accuracy"], ["E20", "Aligned"]].map(([val, lbl]) => (
              <div key={lbl} className="flex-1 glass rounded-xl py-2 text-center">
                <div className="text-base font-black text-gradient">{val}</div>
                <div className="text-[9px] text-emerald-400/60 mt-0.5">{lbl}</div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={onStart}
            className="mt-6 w-full py-4 rounded-2xl font-bold text-base text-white emerald-gradient relative overflow-hidden pulse-glow fade-slide active:scale-95 transition-transform"
            style={{ animationDelay: "0.9s" }}
          >
            <div className="relative z-10 flex items-center justify-center gap-2">
              <Sprout size={18} />
              Get Started
              <ChevronRight size={18} />
            </div>
          </button>

          <p className="text-center text-[11px] text-emerald-500/50 mt-4 fade-slide" style={{ animationDelay: "1.1s" }}>
            Powered by ESP32 · AI Vision · Cloud Analytics
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Screen: Auth ─────────────────────────────────────────────────────────────
function AuthScreen({ onAuth, onBack }: { onAuth: () => void; onBack: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");

  const [state, setState] = useState("");
  const [farmSize, setFarmSize] = useState("");

  const handleSubmit = async () => {
    if (mobile.trim() === "" || password.trim() === "") {
      alert("Please enter Mobile Number and Password");
      return;
    }

    setLoading(true);

    try {
      const email = `${mobile}@smartcane.com`;
    
      if (mode === "register") {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        await setDoc(doc(db, "farmers", userCredential.user.uid), {
          name:name,
          mobile: mobile,
          state: state,
          farmSize: farmSize,
          createdAt: new Date()
        });
      } else {
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
      }

      setLoading(false);
      onAuth();

    } catch (error: any) {
      setLoading(false);
      alert(error.message);
    }
    };
    const googleLogin = async () => {
      try {
        const provider = new GoogleAuthProvider();

        const result = await signInWithPopup(auth, provider);

        await setDoc(
          doc(db, "farmers", result.user.uid),
          {
            name: result.user.displayName || "",
            mobile: result.user.phoneNumber || "",
            state: "",
            farmSize: "",
            createdAt: new Date(),
          },
          { merge: true }
        );

        onAuth();
      } catch (error:any) {
        console.error(error);
        alert(error.message);
      }
    };

    return (
      <div className="relative w-full h-full flex flex-col overflow-y-auto" style={{ background: "linear-gradient(180deg, #030b04 0%, #041508 100%)" }}>
        <div className="absolute top-0 left-0 right-0 h-64 opacity-30" style={{
          background: "radial-gradient(ellipse at 50% 0%, rgba(16,185,129,0.4), transparent 70%)"
        }} />

        <div className="relative z-10 flex flex-col min-h-full px-6">
          <button onClick={onBack} className="mt-12 w-10 h-10 glass rounded-xl flex items-center justify-center">
            <ArrowLeft size={18} className="text-emerald-400" />
          </button>

          <div className="mt-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl emerald-gradient flex items-center justify-center">
              <Leaf size={20} className="text-white" />
            </div>
            <div>
              <div className="text-lg font-black text-white">SmartCane E20</div>
              <div className="text-[10px] text-emerald-400/60 mono">Precision AgriTech Platform</div>
            </div>
          </div>

          <h2 className="mt-8 text-2xl font-black text-white">
            {mode === "login" ? "Welcome back,\nFarmer" : "Join the\nRevolution"}
          </h2>

          {/* Tab toggle */}
          <div className="mt-6 flex glass rounded-2xl p-1">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${mode === m ? "emerald-gradient text-white" : "text-emerald-400/60"}`}
              >
                {m === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="mt-6 flex flex-col gap-4">
            <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
              <Phone size={16} className="text-emerald-500/60 shrink-0" />
              <input
                placeholder="Mobile Number"
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder-emerald-500/40 outline-none"
              />
            </div>

            {mode === "register" && (
              <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                <MapPin size={16} className="text-emerald-500/60 shrink-0" />
                <input
                  placeholder="State (e.g. Uttar Pradesh)"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-white placeholder-emerald-500/40 outline-none"
                />
                
              </div>
            )}

            <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
              <Lock size={16} className="text-emerald-500/60 shrink-0" />
              <input
                placeholder="Password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder-emerald-500/40 outline-none"
              />
              <button onClick={() => setShowPw(v => !v)}>
                {showPw ? (
                  <EyeOff size={15} className="text-emerald-500/60" />
                ) : (
                  <Eye size={15} className="text-emerald-500/60" />
                )}
              </button>
            </div>

            {mode === "register" && (
              <div className="glass rounded-xl px-4 py-3 flex items-center gap-3">
                <Layers size={16} className="text-emerald-500/60 shrink-0" />
                <input
                  placeholder="Farm Size (hectares)"
                  type="number"
                  value={farmSize}
                  onChange={(e) => setFarmSize(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-white placeholder-emerald-500/40 outline-none"
                />
              
              </div>
            )}
          </div>

          {mode === "login" && (
            <button className="mt-3 text-right text-[12px] text-emerald-400/60 w-full">Forgot Password?</button>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="mt-6 w-full py-4 rounded-2xl emerald-gradient text-white font-bold text-sm relative overflow-hidden active:scale-95 transition-transform disabled:opacity-70"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Authenticating...
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <Shield size={16} />
                {mode === "login" ? "Sign In Securely" : "Create Account"}
              </div>
            )}
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-emerald-800/40" />
            <span className="text-xs text-emerald-600">or continue with</span>
            <div className="flex-1 h-px bg-emerald-800/40" />
          </div>

          <button
            onClick={googleLogin}
            className="w-full glass rounded-2xl py-3 flex items-center justify-center gap-3 text-sm font-medium text-white"
          >
            <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center text-[10px] font-black text-green-700">
              G
            </div>
            Continue with Google
          </button>

          <p className="mt-6 text-center text-[11px] text-emerald-500/50 mb-8">
            By continuing you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    );
  }

  // ─── Screen: Dashboard ────────────────────────────────────────────────────────
  function DashboardScreen({ navigate }: { navigate: (s: Screen) => void }) {

const [sensorData, setSensorData] = useState({
  soilMoisture: null as number | null,
  temperature: null as number | null,
  humidity: null as number | null,
  pumpRequested: false,
});

useEffect(() => {
  const sensorRef = ref(realtimeDb, "smartcane");

  const unsubscribe = onValue(sensorRef, (snapshot) => {
    const data = snapshot.val();
    console.log("Firebase sensor data:", data);
    if (data) {
      setSensorData({
        soilMoisture: data.soilMoisture ?? null,
        temperature: data.temperature ?? null,
        humidity: data.humidity ?? null,
        pumpRequested: data.pumpRequested ?? false,
      });
    }
  });

  return () => unsubscribe();
}, []);

    const [refreshing, setRefreshing] = useState(false);
    const [farmer, setFarmer] = useState<any>(null)
    const time = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    useEffect(() => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (!user) return;

        const docRef = doc(db, "farmers", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setFarmer(docSnap.data());
        }
      });

      return () => unsubscribe();
    }, []);

    const refresh = () => {
      setRefreshing(true);
      setTimeout(() => setRefreshing(false), 1500);
    };

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        {/* Header */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-emerald-400/60 mono">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</div>
              <h2 className="text-lg font-black text-white mt-0.5">Farm Dashboard</h2>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={refresh} className="w-9 h-9 glass rounded-xl flex items-center justify-center">
                <RefreshCw size={15} className={`text-emerald-400 ${refreshing ? "animate-spin" : ""}`} />
              </button>
              <button onClick={() => navigate("alerts")} className="w-9 h-9 glass rounded-xl flex items-center justify-center relative">
                <Bell size={15} className="text-emerald-400" />
                <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 blink" />
              </button>
            </div>
          </div>

          {/* Location chip */}
          <div className="mt-2 flex items-center gap-1.5">
            <MapPin size={11} className="text-emerald-500" />
            <span className="text-[11px] text-emerald-400/60">CMR Lakeside Campus, Bengaluru</span>
          </div>
        </div>

        {/* Status chips row */}
        <div className="px-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {[
            { icon: Cpu, label: "ESP32", value: "Online", color: "text-emerald-400" },
            { icon: Wifi, label: "Wi-Fi", value: "-42 dBm", color: "text-sky-400" },
            { icon: Battery, label: "Battery", value: "87%", color: "text-amber-400" },
            { icon: Power, label: "Pump", value: "Active", color: "text-emerald-400" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 glass rounded-full shrink-0">
              <Icon size={11} className={color} />
              <span className="text-[10px] text-emerald-300/50">{label}</span>
              <span className={`text-[10px] font-semibold mono ${color}`}>{value}</span>
            </div>
          ))}
        </div>

        {/* AI Recommendation */}
        <AIRecommCard navigate={navigate} />

        {/* Weather Widget */}
        <WeatherWidget navigate={navigate} />

        {/* Crop Health Score */}
        <div className="px-4 mt-3">
          <GlassCard className="p-4" style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(5,150,105,0.06) 100%)" }}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="text-xs text-emerald-400/60 uppercase tracking-wider">Crop Health Score</div>
                <div className="flex items-end gap-2 mt-1">
                  <span className="text-5xl font-black text-gradient mono">84</span>
                  <span className="text-lg text-emerald-400/60 mb-1">/100</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <TrendingUp size={12} className="text-emerald-400" />
                  <span className="text-xs text-emerald-400">+6 pts this week</span>
                </div>
                <div className="mt-3 space-y-2">
                  <ProgressBar value={84} label="Overall Health" color="#10b981" />
                  <ProgressBar value={91} label="Growth Rate" color="#34d399" />
                  <ProgressBar value={76} label="Disease Resistance" color="#f59e0b" />
                </div>
              </div>
              <div className="ml-4">
                <CircularGauge value={84} max={100} label="Health" unit="/100" color="#10b981" size={96} />
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Key metrics grid */}
        <div className="px-4 mt-3 grid grid-cols-2 gap-3">
          {[
            { 
  icon: Thermometer,
  label: "Temperature",
  value: sensorData.temperature !== null ? String(sensorData.temperature) : "--",
  unit: "°C",
  color: "#f97316",
  sub: "Live sensor reading"
},
{
  icon: Droplets,
  label: "Humidity",
  value: sensorData.humidity !== null ? String(sensorData.humidity) : "--",
  unit: "%",
  color: "#38bdf8",
  sub: "Live sensor reading"
},
{
  icon: Sprout,
  label: "Soil Moisture",
  value: sensorData.soilMoisture !== null ? String(sensorData.soilMoisture) : "--",
  unit: "",
  color: "#10b981",
  sub: "Raw sensor reading"
},
{
  icon: Zap,
  label: "Water Tank",
  value: "73",
  unit: "%",
  color: "#a78bfa",
  sub: "Demo value"
}
          ].map(({ icon: Icon, label, value, unit, color, sub }) => (
            <GlassCard key={label} className="p-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <Icon size={13} style={{ color }} />
                    <span className="text-[10px] text-emerald-300/50">{label}</span>
                  </div>
                  <div className="flex items-end gap-0.5">
                    <span className="text-2xl font-black text-white mono">{value}</span>
                    <span className="text-sm text-emerald-400/60 mb-0.5">{unit}</span>
                  </div>
                  <div className="text-[10px] mt-1" style={{ color: `${color}90` }}>{sub}</div>
                </div>
              </div>
              <ProgressBar value={parseInt(value)} max={unit === "°C" ? 50 : 100} color={color} showValue={false} />
            </GlassCard>
          ))}
        </div>

        {/* Ethanol & Sucrose */}
        <div className="px-4 mt-3 grid grid-cols-2 gap-3">
          <GlassCard className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Beaker size={13} className="text-cyan-400" />
              <span className="text-[10px] text-emerald-300/50">Est. Sucrose</span>
            </div>
            <div className="text-2xl font-black text-white mono">12.4<span className="text-sm text-emerald-400/60">%</span></div>
            <div className="text-[10px] text-cyan-400/70 mt-1">↑ 0.3% vs last week</div>
          </GlassCard>
          <GlassCard className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Flame size={13} className="text-orange-400" />
              <span className="text-[10px] text-emerald-300/50">Ethanol Yield</span>
            </div>
            <div className="text-2xl font-black text-white mono">82.3<span className="text-sm text-emerald-400/60"> L/t</span></div>
            <div className="text-[10px] text-orange-400/70 mt-1">E20 target: 80+ L/t ✓</div>
          </GlassCard>
        </div>

        {/* Quick actions */}
        <div className="px-4 mt-3">
          <div className="text-xs text-emerald-400/40 uppercase tracking-wider mb-2">Quick Actions</div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: Camera, label: "AI Scan", screen: "scan" as Screen, color: "#10b981" },
              { icon: Droplets, label: "Irrigate", screen: "irrigation" as Screen, color: "#38bdf8" },
              { icon: Globe, label: "E20 Impact", screen: "e20" as Screen, color: "#34d399" },
              { icon: Cpu, label: "Devices", screen: "device" as Screen, color: "#f59e0b" },
            ].map(({ icon: Icon, label, screen, color }) => (
              <button key={label} onClick={() => navigate(screen)} className="glass rounded-xl py-3 flex flex-col items-center gap-1.5 active:scale-90 transition-transform">
                <Icon size={18} style={{ color }} />
                <span className="text-[9px] text-emerald-300/60">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Last updated */}
        <div className="px-4 mt-3 mb-2 flex items-center justify-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 blink" />
          <span className="text-[10px] text-emerald-500/50 mono">Live · Last updated {time}</span>
        </div>
      </div>
    );
  }

  // ─── Screen: AI Crop Scan ─────────────────────────────────────────────────────
  function ScanScreen({ onBack }: { onBack: () => void }) {
    const [phase, setPhase] = useState<"ready" | "scanning" | "result">("ready");
    const [progress, setProgress] = useState(0);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const startScan = () => {
      setPhase("scanning");
      let p = 0;
      const iv = setInterval(() => {
        p += 2;
        setProgress(p);
        if (p >= 100) { clearInterval(iv); setPhase("result"); }
      }, 40);
    };

    const results = [
      { disease: "Red Rot (Colletotrichum falcatum)", confidence: 12, severity: "low", color: "#10b981" },
      { disease: "Nutrient Deficiency (N-P-K)", confidence: 68, severity: "medium", color: "#f59e0b" },
      { disease: "Water Stress", confidence: 34, severity: "low", color: "#38bdf8" },
      { disease: "Pokkah Boeng", confidence: 6, severity: "clear", color: "#10b981" },
    ];

    const recs = [
      "Apply 40 kg/ha urea in split doses within 7 days",
      "Increase irrigation frequency — soil moisture at 64%",
      "Monitor Red Rot-susceptible zones; no action needed now",
    ];

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="AI Crop Scan" onBack={onBack} />

        {/* Camera viewfinder */}
        <div className="px-4 mt-2">
          <div className="relative rounded-2xl overflow-hidden" style={{ height: 240, background: "#020804" }}>
            <img
              src="https://images.unsplash.com/photo-1606707761551-e36dc1a23f57?w=800&h=480&fit=crop&auto=format&q=80"
              alt="Sugarcane crop"
              className="w-full h-full object-cover opacity-70"
            />

            {/* Corner markers */}
            {[["top-3 left-3", "border-t-2 border-l-2"], ["top-3 right-3", "border-t-2 border-r-2"], ["bottom-3 left-3", "border-b-2 border-l-2"], ["bottom-3 right-3", "border-b-2 border-r-2"]].map(([pos, bdr], i) => (
              <div key={i} className={`absolute ${pos} w-6 h-6 border-emerald-400 ${bdr} rounded-sm`} />
            ))}

            {/* Scan line */}
            {phase === "scanning" && (
              <div className="absolute left-0 right-0 h-0.5 scan-line" style={{ background: "linear-gradient(90deg, transparent, #10b981, #34d399, #10b981, transparent)" }} />
            )}

            {/* Status overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-3 glass-dark">
              {phase === "ready" && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 blink" />
                  <span className="text-xs text-emerald-300">AI Vision Ready · Point at crop</span>
                </div>
              )}
              {phase === "scanning" && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-emerald-300">Analyzing crop patterns...</span>
                    <span className="mono text-xs text-emerald-400">{progress}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-emerald-900/50 overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}
              {phase === "result" && (
                <div className="flex items-center gap-2">
                  <CheckCircle size={14} className="text-emerald-400" />
                  <span className="text-xs text-emerald-300">Analysis complete · CO-86032 cultivar</span>
                </div>
              )}
            </div>

            {phase === "result" && (
              <div className="absolute top-3 left-0 right-0 flex justify-center">
                <div className="glass-dark rounded-lg px-3 py-1.5 flex items-center gap-2">
                  <CheckCircle size={12} className="text-emerald-400" />
                  <span className="text-[10px] text-emerald-300 font-semibold">Healthy Majority · Confidence 87%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {phase === "ready" && (
          <div className= "px-4 mt-4 flex gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-3.5 rounded-2xl glass text-emerald-400 font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Camera size={16} />
              <span>Camera Photo</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  alert("Selected: " + file.name);
                }
              }}
            />
            </div>
          )}

        {/* Results */}
        {phase === "result" && (
          <div className="px-4 mt-4 space-y-3 fade-slide">
            <div className="text-xs text-emerald-400/40 uppercase tracking-wider">Disease Analysis Results</div>

            {results.map((r) => (
              <GlassCard key={r.disease} className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 pr-3">
                    <div className="text-xs font-semibold text-white leading-tight">{r.disease}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: `${r.color}90` }}>
                      {r.severity === "clear" ? "No action needed" : r.severity === "low" ? "Monitor closely" : "Attention required"}
                    </div>
                  </div>
                  <div className={`px-2 py-0.5 rounded-full text-[9px] font-bold border`}
                    style={{ color: r.color, borderColor: `${r.color}40`, background: `${r.color}10` }}>
                    {r.severity.toUpperCase()}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[10px] text-emerald-300/40">Confidence</span>
                    <span className="mono text-[10px]" style={{ color: r.color }}>{r.confidence}%</span>
                  </div>
                  <ProgressBar value={r.confidence} color={r.color} showValue={false} />
                </div>
              </GlassCard>
            ))}

            {/* Recommendations */}
            <div className="text-xs text-emerald-400/40 uppercase tracking-wider mt-4">AI Recommendations</div>
            {recs.map((rec, i) => (
              <GlassCard key={i} className="p-3 flex items-start gap-3">
                <div className="w-5 h-5 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-black text-emerald-400 mono">{i + 1}</span>
                </div>
                <span className="text-xs text-emerald-200/80 leading-relaxed">{rec}</span>
              </GlassCard>
            ))}

            <button onClick={() => setPhase("ready")} className="w-full py-3 glass rounded-2xl text-emerald-400 text-sm font-semibold active:scale-95 transition-transform">
              Scan Again
            </button>
          </div>
        )}
      </div>
    );
  }

  // ─── Screen: Smart Irrigation ─────────────────────────────────────────────────
  function IrrigationScreen({ onBack }: { onBack: () => void }) {
    const [activeZone, setActiveZone] = useState("A");
    const [pumps, setPumps] = useState<Record<string, boolean>>({ A: true, B: false, C: true, D: false });
    const [schedule, setSchedule] = useState(true);

    const zone = zones.find(z => z.id === activeZone)!;

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="Smart Irrigation" onBack={onBack} />

        {/* Zone selector */}
        <div className="px-4 mt-2">
          <div className="flex gap-2">
            {zones.map((z) => (
              <button
                key={z.id}
                onClick={() => setActiveZone(z.id)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${activeZone === z.id ? "emerald-gradient text-white" : "glass text-emerald-400/60"}`}
              >
                Zone {z.id}
              </button>
            ))}
          </div>
        </div>

        {/* Zone info */}
        <div className="px-4 mt-3">
          <GlassCard className="p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="text-base font-black text-white">{zone.name}</div>
                <div className="text-[11px] text-emerald-400/60 mono">{zone.area} · {zone.crop}</div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-semibold ${pumps[zone.id] ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                {pumps[zone.id] ? "● Active" : "○ Idle"}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <CircularGauge value={zone.moisture} max={100} label="Moisture" unit="%" color="#10b981" size={76} />
              <CircularGauge value={pumps[zone.id] ? zone.drip : 0} max={100} label="Drip Rate" unit="%" color="#38bdf8" size={76} />
              <CircularGauge value={82} max={100} label="Efficiency" unit="%" color="#a78bfa" size={76} />
            </div>

            {/* Pump toggle */}
            <div className="mt-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-white">Pump Control</div>
                <div className="text-[11px] text-emerald-400/60">Zone {zone.id} drip system</div>
              </div>
              <button
                onClick={() => setPumps(p => ({ ...p, [zone.id]: !p[zone.id] }))}
                className={`w-14 h-7 rounded-full transition-all duration-300 relative ${pumps[zone.id] ? "bg-emerald-500" : "bg-emerald-900/50"}`}
              >
                <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${pumps[zone.id] ? "left-8" : "left-1"}`} />
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Water stats */}
        <div className="px-4 mt-3 grid grid-cols-2 gap-3">
          {[
            { label: "Today's Usage", value: "3,240 L", icon: Droplets, color: "#38bdf8" },
            { label: "This Week", value: "18,720 L", icon: Activity, color: "#10b981" },
            { label: "Savings vs Flood", value: "42%", icon: TrendingUp, color: "#34d399" },
            { label: "Next Schedule", value: "06:00 AM", icon: Clock, color: "#a78bfa" },
          ].map(({ label, value, icon: Icon, color }) => (
            <GlassCard key={label} className="p-3">
              <Icon size={14} style={{ color }} />
              <div className="mt-1.5 text-base font-black text-white mono">{value}</div>
              <div className="text-[10px] text-emerald-300/50 mt-0.5">{label}</div>
            </GlassCard>
          ))}
        </div>

        {/* Schedule toggle */}
        <div className="px-4 mt-3">
          <GlassCard className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">Auto Schedule</div>
              <div className="text-[11px] text-emerald-400/60">AI-optimized irrigation timing</div>
            </div>
            <button
              onClick={() => setSchedule(v => !v)}
              className={`w-14 h-7 rounded-full transition-all duration-300 relative ${schedule ? "bg-emerald-500" : "bg-emerald-900/50"}`}
            >
              <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${schedule ? "left-8" : "left-1"}`} />
            </button>
          </GlassCard>
        </div>

        {/* All zones summary */}
        <div className="px-4 mt-3">
          <div className="text-xs text-emerald-400/40 uppercase tracking-wider mb-2">All Zones Status</div>
          {zones.map((z) => (
            <GlassCard key={z.id} className="p-3 mb-2 flex items-center gap-3" onClick={() => setActiveZone(z.id)}>
              <StatusDot status={pumps[z.id] ? "online" : "offline"} />
              <div className="flex-1">
                <div className="flex justify-between">
                  <span className="text-xs font-semibold text-white">{z.name} · {z.crop}</span>
                  <span className="mono text-xs text-emerald-400">{z.moisture}%</span>
                </div>
                <ProgressBar value={z.moisture} color={z.moisture > 60 ? "#10b981" : z.moisture > 40 ? "#f59e0b" : "#f43f5e"} showValue={false} />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ─── Screen: Analytics ────────────────────────────────────────────────────────
  function AnalyticsScreen({ onBack }: { onBack: () => void }) {
    const [tab, setTab] = useState<"temp" | "humidity" | "sucrose" | "yield">("temp");

    const tabConfig = {
      temp: { label: "Temperature", key: "temp", unit: "°C", color: "#f97316", gradient: ["#f97316", "#ea580c"] },
      humidity: { label: "Humidity", key: "humidity", unit: "%", color: "#38bdf8", gradient: ["#38bdf8", "#0ea5e9"] },
      sucrose: { label: "Sucrose", key: "sucrose", unit: "%", color: "#34d399", gradient: ["#34d399", "#10b981"] },
      yield: { label: "Eth. Yield", key: "yield", unit: "L/t", color: "#a78bfa", gradient: ["#a78bfa", "#8b5cf6"] },
    };

    const cfg = tabConfig[tab];
    const vals = weeklyData.map(d => (d as any)[cfg.key] as number);
    const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
    const max = Math.max(...vals).toFixed(1);
    const min = Math.min(...vals).toFixed(1);

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="Analytics" onBack={onBack} />

        {/* Tab selector */}
        <div className="px-4 mt-2 flex gap-1.5">
          {(Object.keys(tabConfig) as (keyof typeof tabConfig)[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-xl text-[10px] font-semibold transition-all duration-200 ${tab === t ? "emerald-gradient text-white" : "glass text-emerald-400/50"}`}
            >
              {tabConfig[t].label}
            </button>
          ))}
        </div>

        {/* Summary stats */}
        <div className="px-4 mt-3 grid grid-cols-3 gap-2">
          {[["7-Day Avg", avg, cfg.unit], ["Peak", max, cfg.unit], ["Low", min, cfg.unit]].map(([lbl, val, unit]) => (
            <GlassCard key={lbl} className="p-3 text-center">
              <div className="text-[10px] text-emerald-300/50">{lbl}</div>
              <div className="text-lg font-black mono mt-1" style={{ color: cfg.color }}>{val}<span className="text-xs text-emerald-400/50">{unit}</span></div>
            </GlassCard>
          ))}
        </div>

        {/* Main chart */}
        <div className="px-4 mt-3">
          <GlassCard className="p-4">
            <div className="text-xs text-emerald-400/60 mb-3">7-Day {cfg.label} Trend</div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={weeklyData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={`grad-${tab}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={cfg.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={cfg.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(52,211,153,0.08)" strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fill: "rgba(110,231,183,0.5)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgba(110,231,183,0.5)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#071209", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ color: "#6ee7b7" }}
                  itemStyle={{ color: cfg.color }}
                />
                <Area type="monotone" dataKey={cfg.key} stroke={cfg.color} strokeWidth={2} fill={`url(#grad-${tab})`} dot={{ fill: cfg.color, r: 3, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Bar chart */}
        <div className="px-4 mt-3">
          <GlassCard className="p-4">
            <div className="text-xs text-emerald-400/60 mb-3">Daily Distribution</div>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={weeklyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" tick={{ fill: "rgba(110,231,183,0.5)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgba(110,231,183,0.5)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#071209", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey={cfg.key} fill={cfg.color} radius={[4, 4, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Insight */}
        <div className="px-4 mt-3 mb-2">
          <GlassCard className="p-3 flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
              <Star size={14} className="text-emerald-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">AI Insight</div>
              <div className="text-[11px] text-emerald-300/60 mt-0.5 leading-relaxed">
                {tab === "sucrose"
                  ? "Sucrose levels trending upward. Optimal harvest window in 18–22 days for maximum E20 ethanol yield."
                  : tab === "temp"
                    ? "Temperature spikes on Friday may reduce sucrose synthesis. Consider shade nets in Zone A."
                    : tab === "humidity"
                      ? "High humidity Saturday increases fungal risk. Ensure adequate air circulation between rows."
                      : "Ethanol yield projections exceed E20 minimum threshold. Maintain current agronomic practices."}
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  // ─── Screen: Alerts ────────────────────────────────────────────────────────────
  function AlertsScreen({ onBack }: { onBack: () => void }) {
    const [filter, setFilter] = useState<"all" | "unread">("all");
    const [readIds, setReadIds] = useState<Set<number>>(new Set([3, 4, 5, 6]));

    const visible = alertsData.filter(a => filter === "all" || !readIds.has(a.id));

    const typeColors: Record<string, string> = {
      critical: "#f43f5e", warning: "#f59e0b", success: "#10b981", info: "#38bdf8"
    };

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="Alerts & Notifications" onBack={onBack} />

        {/* Filter */}
        <div className="px-4 mt-2 flex gap-2">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filter === f ? "emerald-gradient text-white" : "glass text-emerald-400/60"}`}
            >
              {f === "all" ? `All (${alertsData.length})` : `Unread (${alertsData.filter(a => !readIds.has(a.id)).length})`}
            </button>
          ))}
        </div>

        {/* Alert list */}
        <div className="px-4 mt-3 space-y-2">
          {visible.map((alert) => {
            const isRead = readIds.has(alert.id);
            const color = typeColors[alert.type];
            return (
              <GlassCard
                key={alert.id}
                className={`p-3 transition-all duration-200 ${!isRead ? "border-l-2" : ""}`}
                style={!isRead ? { borderLeftColor: color } : {}}
                onClick={() => setReadIds(s => new Set([...s, alert.id]))}
              >
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}15` }}>
                    <AlertIcon type={alert.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-xs font-semibold ${isRead ? "text-emerald-200/60" : "text-white"}`}>{alert.title}</span>
                      <span className="text-[9px] text-emerald-500/50 mono shrink-0">{alert.time}</span>
                    </div>
                    <p className="text-[11px] text-emerald-300/50 mt-0.5 leading-relaxed">{alert.desc}</p>
                    {!isRead && (
                      <div className="mt-1.5 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                        <span className="text-[9px]" style={{ color }}>Tap to mark as read</span>
                      </div>
                    )}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>

        {visible.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 px-8 text-center mt-16">
            <CheckCircle size={40} className="text-emerald-500/30" />
            <div className="text-sm text-emerald-400/50">All caught up! No unread alerts.</div>
          </div>
        )}
      </div>
    );
  }

  // ─── Screen: Farm Location ────────────────────────────────────────────────────
  function LocationScreen({ onBack }: { onBack: () => void }) {
    const [selectedSensor, setSelectedSensor] = useState<number | null>(null);
    const sensors = [
      { id: 1, x: 25, y: 30, zone: "A", type: "Soil", status: "online" as const },
      { id: 2, x: 60, y: 25, zone: "B", type: "Weather", status: "online" as const },
      { id: 3, x: 40, y: 55, zone: "C", type: "Moisture", status: "warning" as const },
      { id: 4, x: 75, y: 60, zone: "D", type: "Drip", status: "online" as const },
      { id: 5, x: 15, y: 65, zone: "A", type: "Camera", status: "online" as const },
    ];

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="Farm Location" onBack={onBack} />

        <div className="px-4 mt-2 mb-3">
          <div className="glass rounded-xl px-4 py-2.5 flex items-center gap-2">
            <MapPin size={14} className="text-emerald-500" />
            <span className="text-xs text-emerald-300/60">CMR Lakeside Campus, Bengaluru · 8.8 ha Total</span>
          </div>
        </div>

        {/* Farm map */}
        <div className="px-4">
          <GlassCard className="overflow-hidden" style={{ height: 280 }}>
            <div className="relative w-full h-full" style={{ background: "linear-gradient(135deg, #041408 0%, #061a09 100%)" }}>
              {/* Grid lines */}
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={`h${i}`} className="absolute left-0 right-0 h-px opacity-10" style={{ top: `${(i + 1) * 12.5}%`, background: "#10b981" }} />
              ))}
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={`v${i}`} className="absolute top-0 bottom-0 w-px opacity-10" style={{ left: `${(i + 1) * 12.5}%`, background: "#10b981" }} />
              ))}

              {/* Zone areas */}
              {[
                { id: "A", x: 0, y: 0, w: 45, h: 48, color: "rgba(16,185,129,0.15)", label: "Zone A\n2.4 ha" },
                { id: "B", x: 45, y: 0, w: 55, h: 45, color: "rgba(56,189,248,0.12)", label: "Zone B\n1.8 ha" },
                { id: "C", x: 0, y: 48, w: 60, h: 52, color: "rgba(167,139,250,0.12)", label: "Zone C\n3.1 ha" },
                { id: "D", x: 60, y: 45, w: 40, h: 55, color: "rgba(245,158,11,0.12)", label: "Zone D\n1.5 ha" },
              ].map((zone) => (
                <div
                  key={zone.id}
                  className="absolute flex items-center justify-center"
                  style={{
                    left: `${zone.x}%`, top: `${zone.y}%`,
                    width: `${zone.w}%`, height: `${zone.h}%`,
                    background: zone.color,
                    border: "1px solid rgba(52,211,153,0.15)"
                  }}
                >
                  <span className="text-[9px] text-emerald-400/40 text-center whitespace-pre-line">{zone.label}</span>
                </div>
              ))}

              {/* Sensor markers */}
              {sensors.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSensor(selectedSensor === s.id ? null : s.id)}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${s.x}%`, top: `${s.y}%` }}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${selectedSensor === s.id ? "scale-125" : ""}`}
                    style={{
                      background: s.status === "warning" ? "rgba(245,158,11,0.3)" : "rgba(16,185,129,0.3)",
                      borderColor: s.status === "warning" ? "#f59e0b" : "#10b981"
                    }}>
                    <div className="w-2 h-2 rounded-full" style={{ background: s.status === "warning" ? "#f59e0b" : "#10b981" }} />
                  </div>
                  {selectedSensor === s.id && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 glass-dark rounded-lg px-2 py-1 whitespace-nowrap z-10">
                      <div className="text-[9px] text-white font-semibold">{s.type} · Zone {s.zone}</div>
                    </div>
                  )}
                </button>
              ))}

              {/* Legend */}
              <div className="absolute bottom-2 right-2 glass-dark rounded-lg p-2 space-y-1">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-400" /><span className="text-[8px] text-emerald-300/60">Online</span></div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-400" /><span className="text-[8px] text-emerald-300/60">Warning</span></div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Sensor list */}
        <div className="px-4 mt-3">
          <div className="text-xs text-emerald-400/40 uppercase tracking-wider mb-2">Sensor Network</div>
          {sensors.map((s) => (
            <GlassCard key={s.id} className="p-3 mb-2 flex items-center gap-3">
              <StatusDot status={s.status} />
              <div className="flex-1">
                <div className="flex justify-between">
                  <span className="text-xs font-semibold text-white">{s.type} Sensor · Zone {s.zone}</span>
                  <span className="mono text-[10px] text-emerald-400">SN-0{s.id}</span>
                </div>
                <div className="text-[10px] text-emerald-300/50 mt-0.5">{s.status === "warning" ? "⚠ Low battery · Check soon" : "Transmitting normally"}</div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    );
  }

  // ─── Screen: Device Health ────────────────────────────────────────────────────
  function DeviceScreen({ onBack }: { onBack: () => void }) {
    const getBattColor = (b: number) => b > 50 ? "#10b981" : b > 20 ? "#f59e0b" : "#f43f5e";
    const getSignalBars = (rssi: number) => rssi > -50 ? 4 : rssi > -60 ? 3 : rssi > -70 ? 2 : 1;

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="Device Health" onBack={onBack} />

        {/* Summary */}
        <div className="px-4 mt-2 grid grid-cols-3 gap-2">
          {[
            { label: "Online", value: "4/5", color: "#10b981" },
            { label: "Warnings", value: "1", color: "#f59e0b" },
            { label: "Avg Battery", value: "74%", color: "#a78bfa" },
          ].map(({ label, value, color }) => (
            <GlassCard key={label} className="p-3 text-center">
              <div className="text-xl font-black mono" style={{ color }}>{value}</div>
              <div className="text-[10px] text-emerald-300/50 mt-0.5">{label}</div>
            </GlassCard>
          ))}
        </div>

        {/* Device list */}
        <div className="px-4 mt-3 space-y-2">
          {devicesData.map((d) => {
            const bars = getSignalBars(d.signal);
            return (
              <GlassCard key={d.id} className={`p-4 ${d.status === "warning" ? "border border-amber-500/30" : ""}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${d.status === "warning" ? "bg-amber-500/15" : "bg-emerald-500/10"}`}>
                    <Cpu size={18} className={d.status === "warning" ? "text-amber-400" : "text-emerald-400"} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">{d.name}</span>
                      <StatusDot status={d.status as any} />
                    </div>
                    <div className="mono text-[10px] text-emerald-400/50 mt-0.5">{d.id} · Sync: {d.lastSync}</div>

                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <Battery size={11} style={{ color: getBattColor(d.battery) }} />
                        <span className="text-[10px] text-emerald-300/40 w-14">Battery</span>
                        <div className="flex-1">
                          <ProgressBar value={d.battery} color={getBattColor(d.battery)} showValue={false} />
                        </div>
                        <span className="mono text-[10px]" style={{ color: getBattColor(d.battery) }}>{d.battery}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Signal size={11} className="text-sky-400" />
                        <span className="text-[10px] text-emerald-300/40 w-14">Signal</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className={`w-1.5 rounded-full transition-all ${i < bars ? "bg-sky-400" : "bg-emerald-900/50"}`} style={{ height: `${6 + i * 3}px` }} />
                          ))}
                        </div>
                        <span className="mono text-[10px] text-sky-400 ml-1">{d.signal} dBm</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Thermometer size={11} className="text-orange-400" />
                        <span className="text-[10px] text-emerald-300/40 w-14">Temp</span>
                        <span className="mono text-[10px] text-orange-400">{d.temp}°C</span>
                      </div>
                    </div>
                  </div>
                </div>

                {d.status === "warning" && (
                  <div className="mt-3 px-3 py-2 rounded-xl bg-amber-500/10 flex items-center gap-2">
                    <AlertTriangle size={11} className="text-amber-400" />
                    <span className="text-[10px] text-amber-300">Battery critical — replace within 24 hours</span>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      </div>
    );
  }

  // ─── Screen: Settings ─────────────────────────────────────────────────────────
  function SettingsScreen({ onBack, onLogout, navigate }: { onBack: () => void; onLogout: () => void; navigate: (s: Screen) => void}) {
    const [notifs, setNotifs] = useState(true);
    const [weather, setWeather] = useState(true);
    const [autoIrr, setAutoIrr] = useState(false);
    const [darkMode, setDarkMode] = useState(true);
    const [farmer, setFarmer] = useState<any>(null);
    useEffect(() => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (!user) return;

        const docRef = doc(db, "farmers", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setFarmer(docSnap.data());
        }
      });

      return () => unsubscribe();
    }, []);

    const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
      <button onClick={onChange} className={`w-11 h-6 rounded-full transition-all duration-300 relative ${value ? "bg-emerald-500" : "bg-emerald-900/50"}`}>
        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${value ? "left-6" : "left-0.5"}`} />
      </button>
    );

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="Settings" onBack={onBack} />

        {/* Profile */}
        <div className="px-4 mt-2">
          <GlassCard className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl emerald-gradient flex items-center justify-center">
                <User size={24} className="text-white" />
              </div>
              <div>
                <div className="text-base font-black text-white">{farmer?.name || "Farmer"}</div>
                <div className="text-xs text-emerald-400/60">{farmer?.mobile || ""}</div>
                <div className="mono text-[10px] text-emerald-500/50 mt-0.5">{farmer?.state || ""},{farmer?.farmSize || ""}</div>
              </div>
              <ChevronRight size={16} className="text-emerald-500/40 ml-auto" />
            </div>
          </GlassCard>
        </div>

        {/* Notifications */}
        <div className="px-4 mt-4">
          <div className="text-[10px] text-emerald-400/40 uppercase tracking-wider mb-2">Notifications</div>
          <GlassCard className="divide-y divide-emerald-800/30">
            {[
              { label: "Push Notifications", sub: "Alerts and crop updates", val: notifs, fn: () => setNotifs(v => !v) },
              { label: "Weather Alerts", sub: "Rainfall and frost warnings", val: weather, fn: () => setWeather(v => !v) },
              { label: "Auto Irrigation", sub: "AI-triggered watering", val: autoIrr, fn: () => setAutoIrr(v => !v) },
            ].map(({ label, sub, val, fn }) => (
              <div key={label} className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-sm text-white">{label}</div>
                  <div className="text-[10px] text-emerald-400/50">{sub}</div>
                </div>
                <Toggle value={val} onChange={fn} />
              </div>
            ))}
          </GlassCard>
        </div>

        {/* Navigation shortcuts */}
        <div className="px-4 mt-4">
          <div className="text-[10px] text-emerald-400/40 uppercase tracking-wider mb-2">Platform</div>
          <GlassCard className="divide-y divide-emerald-800/30">
            {[
              { icon: Globe, label: "E20 Impact Dashboard", screen: "e20" as Screen },
              { icon: Cpu, label: "Device Health", screen: "device" as Screen },
              { icon: MapPin, label: "Farm Location", screen: "location" as Screen },
              { icon: Bell, label: "Alert History", screen: "alerts" as Screen },
            ].map(({ icon: Icon, label, screen }) => (
              <button key={label} onClick={() => navigate(screen)} className="w-full flex items-center gap-3 px-4 py-3 active:bg-emerald-900/20 transition-colors">
                <Icon size={16} className="text-emerald-500" />
                <span className="text-sm text-white flex-1 text-left">{label}</span>
                <ChevronRight size={14} className="text-emerald-500/40" />
              </button>
            ))}
          </GlassCard>
        </div>

        {/* App info */}
        <div className="px-4 mt-4">
          <div className="text-[10px] text-emerald-400/40 uppercase tracking-wider mb-2">About</div>
          <GlassCard className="divide-y divide-emerald-800/30">
            {[
              { label: "App Version", value: "v2.4.1" },
              { label: "Firmware", value: "ESP32 v1.8.3" },
              { label: "E20 Compliance", value: "Certified ✓" },
              { label: "AI Model", value: "CropVision 3.0" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-white">{label}</span>
                <span className="mono text-xs text-emerald-400">{value}</span>
              </div>
            ))}
          </GlassCard>
        </div>

        {/* Logout */}
        <div className="px-4 mt-4 mb-6">
          <button onClick={onLogout} className="w-full py-3.5 rounded-2xl border border-red-500/30 text-red-400 font-semibold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform" style={{ background: "rgba(244,63,94,0.06)" }}>
            <Power size={15} />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  // ─── Screen: E20 Impact ───────────────────────────────────────────────────────
  function E20ImpactScreen({ onBack }: { onBack: () => void }) {
    const d = e20Data;
    const monthlyData = [
      { month: "Aug", ethanol: 610, sucrose: 11.8 },
      { month: "Sep", ethanol: 648, sucrose: 12.0 },
      { month: "Oct", ethanol: 682, sucrose: 12.1 },
      { month: "Nov", ethanol: 706, sucrose: 12.3 },
      { month: "Dec", ethanol: 724, sucrose: 12.4 },
    ];

    return (
      <div className="flex flex-col h-full overflow-y-auto pb-24">
        <BackHeader title="E20 Impact Dashboard" onBack={onBack} />

        {/* Hero banner */}
        <div className="px-4 mt-2">
          <div className="rounded-2xl p-5 relative overflow-hidden" style={{
            background: "linear-gradient(135deg, #065f46 0%, #052e16 60%, #030b04 100%)",
            border: "1px solid rgba(52,211,153,0.25)"
          }}>
            <div className="absolute inset-0 opacity-20" style={{
              background: "radial-gradient(ellipse at 80% 20%, rgba(52,211,153,0.6) 0%, transparent 60%)"
            }} />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                  <Flame size={14} className="text-amber-400" />
                </div>
                <span className="text-xs text-emerald-300/70 uppercase tracking-widest">India E20 Ethanol Mission</span>
              </div>
              <div className="text-2xl font-black text-white">{d.ethanol} L/tonne</div>
              <div className="text-sm text-emerald-300/70 mt-0.5">Estimated Ethanol Yield · E20 Certified ✓</div>
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-emerald-300/60">Mission Progress</span>
                  <span className="text-emerald-300 mono font-semibold">{d.missionProgress}%</span>
                </div>
                <div className="h-2 rounded-full bg-emerald-900/60 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000" style={{
                    width: `${d.missionProgress}%`,
                    background: "linear-gradient(90deg, #10b981, #34d399)",
                    boxShadow: "0 0 10px rgba(52,211,153,0.6)"
                  }} />
                </div>
                <div className="text-[10px] text-emerald-400/50 mt-1">Target: 20% ethanol blending by 2025–26</div>
              </div>
            </div>
          </div>
        </div>

        {/* Key impact metrics */}
        <div className="px-4 mt-3 grid grid-cols-2 gap-3">
          {[
            { icon: Beaker, label: "Sucrose Level", value: `${d.sucrose}%`, sub: "Above E20 threshold", color: "#34d399" },
            { icon: Droplets, label: "Water Saved", value: `${d.waterSaved}%`, sub: "vs. flood irrigation", color: "#38bdf8" },
            { icon: Leaf, label: "CO₂ Reduced", value: `${d.co2Reduced}t`, sub: "Per hectare / season", color: "#10b981" },
            { icon: Zap, label: "Energy Saved", value: `${d.energySaved}%`, sub: "vs. conventional", color: "#f59e0b" },
          ].map(({ icon: Icon, label, value, sub, color }) => (
            <GlassCard key={label} className="p-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2" style={{ background: `${color}15` }}>
                <Icon size={15} style={{ color }} />
              </div>
              <div className="text-xl font-black mono" style={{ color }}>{value}</div>
              <div className="text-xs text-white font-medium mt-0.5">{label}</div>
              <div className="text-[10px] text-emerald-300/50 mt-0.5">{sub}</div>
            </GlassCard>
          ))}
        </div>

        {/* Monthly ethanol production chart */}
        <div className="px-4 mt-3">
          <GlassCard className="p-4">
            <div className="flex justify-between items-center mb-3">
              <div className="text-xs text-emerald-400/60">Monthly Ethanol Projection (L)</div>
              <div className="mono text-xs text-emerald-400 font-semibold">↑ 18.7% YoY</div>
            </div>
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" tick={{ fill: "rgba(110,231,183,0.5)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgba(110,231,183,0.5)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#071209", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="ethanol" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Farm stats */}
        <div className="px-4 mt-3">
          <div className="text-xs text-emerald-400/40 uppercase tracking-wider mb-2">Farm Contribution</div>
          <GlassCard className="divide-y divide-emerald-800/30">
            {[
              { label: "Farm Area Monitored", value: `${d.farmHa} ha`, color: "#10b981" },
              { label: "Monthly Ethanol Output", value: `${d.monthlyEthanol} L`, color: "#34d399" },
              { label: "Sugar Recovery Rate", value: `${d.sugarRecovery}%`, color: "#38bdf8" },
              { label: "Days to Optimal Harvest", value: `${d.daysToHarvest} days`, color: "#f59e0b" },
              { label: "Total Projected Yield", value: `${d.totalYield} tonnes`, color: "#a78bfa" },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-emerald-200/80">{label}</span>
                <span className="mono text-sm font-bold" style={{ color }}>{value}</span>
              </div>
            ))}
          </GlassCard>
        </div>

        {/* Mission contribution badge */}
        <div className="px-4 mt-3 mb-2">
          <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.1), rgba(52,211,153,0.06))", border: "1px solid rgba(52,211,153,0.2)" }}>
            <div className="w-10 h-10 rounded-2xl emerald-gradient flex items-center justify-center shrink-0" style={{ boxShadow: "0 0 16px rgba(16,185,129,0.5)" }}>
              <Globe size={18} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Contributing to India's Green Future</div>
              <div className="text-[11px] text-emerald-300/60 mt-0.5 leading-relaxed">
                Your farm is reducing fossil fuel dependency and supporting the Government of India's E20 blending mandate.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Chatbot Overlay ──────────────────────────────────────────────────────────
  function ChatBot({ onClose }: { onClose: () => void }) {
    const [messages, setMessages] = useState(initMessages);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const bottomRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, typing]);

    const sendMessage = () => {
      const text = input.trim();
      if (!text) return;
      setMessages(m => [...m, { role: "user", text }]);
      setInput("");
      setTyping(true);

      const lower = text.toLowerCase();
      const key = Object.keys(botResponses).find(k => lower.includes(k)) ?? "default";
      setTimeout(() => {
        setTyping(false);
        setMessages(m => [...m, { role: "ai", text: botResponses[key] }]);
      }, 1400);
    };

    const suggestions = ["Irrigation advice", "Sucrose level?", "Disease risk", "Ethanol yield", "Weather impact"];

    return (
      <div className="absolute inset-0 z-50 flex flex-col" style={{ background: "rgba(3,11,4,0.97)", backdropFilter: "blur(24px)" }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-4 pt-5 pb-4" style={{ borderBottom: "1px solid rgba(52,211,153,0.12)" }}>
          <div className="w-10 h-10 rounded-2xl emerald-gradient flex items-center justify-center" style={{ boxShadow: "0 0 16px rgba(16,185,129,0.5)" }}>
            <Leaf size={18} className="text-white" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-black text-white">SmartCane AI Assistant</div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 blink" />
              <span className="text-[10px] text-emerald-400/60">CropVision 3.0 · Online</span>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 glass rounded-xl flex items-center justify-center active:scale-90 transition-transform">
            <X size={16} className="text-emerald-400" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "ai" && (
                <div className="w-6 h-6 rounded-lg emerald-gradient flex items-center justify-center mr-2 shrink-0 mt-1">
                  <Leaf size={11} className="text-white" />
                </div>
              )}
              <div
                className={`max-w-[78%] px-3 py-2.5 rounded-2xl text-sm leading-relaxed ${m.role === "user"
                  ? "text-white rounded-tr-sm"
                  : "text-emerald-100 rounded-tl-sm"
                  }`}
                style={m.role === "user"
                  ? { background: "linear-gradient(135deg, #10b981, #059669)" }
                  : { background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)" }
                }
              >
                {m.text}
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex justify-start items-center gap-2">
              <div className="w-6 h-6 rounded-lg emerald-gradient flex items-center justify-center shrink-0">
                <Leaf size={11} className="text-white" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center" style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)" }}>
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto">
          {suggestions.map(s => (
            <button key={s} onClick={() => { setInput(s); }} className="shrink-0 px-3 py-1.5 rounded-full text-[10px] font-semibold text-emerald-400 active:scale-95 transition-transform" style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)" }}>
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="px-4 pb-6 pt-2" style={{ borderTop: "1px solid rgba(52,211,153,0.12)" }}>
          <div className="flex gap-2 items-center glass rounded-2xl px-4 py-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              placeholder="Ask about your crop..."
              className="flex-1 bg-transparent text-sm text-white placeholder-emerald-500/40 outline-none"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || typing}
              className="w-8 h-8 rounded-xl emerald-gradient flex items-center justify-center active:scale-90 transition-transform disabled:opacity-40"
            >
              <Send size={13} className="text-white" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Bottom Navigation ────────────────────────────────────────────────────────
  const navItems = [
    { icon: Home, label: "Home", screen: "dashboard" as Screen },
    { icon: Camera, label: "AI Scan", screen: "scan" as Screen },
    { icon: Droplets, label: "Irrigate", screen: "irrigation" as Screen },
    { icon: BarChart2, label: "Analytics", screen: "analytics" as Screen },
    { icon: Settings, label: "Settings", screen: "settings" as Screen },
  ];

  function BottomNav({ active, navigate }: { active: Screen; navigate: (s: Screen) => void }) {
    return (
      <div className="absolute bottom-0 left-0 right-0 pb-safe" style={{ background: "rgba(3,11,4,0.92)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(52,211,153,0.12)" }}>
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map(({ icon: Icon, label, screen }) => {
            const isActive = active === screen;
            return (
              <button
                key={screen}
                onClick={() => navigate(screen)}
                className="flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl transition-all duration-200 active:scale-90"
                style={isActive ? { background: "rgba(16,185,129,0.12)" } : {}}
              >
                <Icon size={20} className={isActive ? "text-emerald-400" : "text-emerald-700"} strokeWidth={isActive ? 2.5 : 1.8} />
                <span className={`text-[9px] font-semibold ${isActive ? "text-emerald-400" : "text-emerald-700"}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ─── App Shell ────────────────────────────────────────────────────────────────
  const mainScreens: Screen[] = ["dashboard", "scan", "irrigation", "analytics", "settings"];

  export default function App() {
    const [screen, setScreen] = useState<Screen>("landing");
    const [authed, setAuthed] = useState(false);
    const [chatOpen, setChatOpen] = useState(false);

    const navigate = (s: Screen) => setScreen(s);
    const goBack = () => setScreen(authed ? "dashboard" : "landing");

    const showNav = mainScreens.includes(screen);
    const showChatFab = authed && screen !== "landing" && screen !== "auth";

    const renderScreen = () => {
      switch (screen) {
        case "landing": return <LandingScreen onStart={() => setScreen("auth")} />;
        case "auth": return <AuthScreen onAuth={() => { setAuthed(true); setScreen("dashboard"); }} onBack={() => setScreen("landing")} />;
        case "dashboard": return <DashboardScreen navigate={navigate} />;
        case "scan": return <ScanScreen onBack={goBack} />;
        case "irrigation": return <IrrigationScreen onBack={goBack} />;
        case "analytics": return <AnalyticsScreen onBack={goBack} />;
        case "alerts": return <AlertsScreen onBack={goBack} />;
        case "location": return <LocationScreen onBack={goBack} />;
        case "device": return <DeviceScreen onBack={goBack} />;
        case "e20": return <E20ImpactScreen onBack={goBack} />;
        case "settings": return <SettingsScreen onBack={goBack} onLogout={() => { setAuthed(false); setScreen("landing"); }} navigate={navigate}/>;
      }
    };

    return (
      <>
        <GlobalStyles />
        <div className="w-screen h-screen flex items-center justify-center" style={{ background: "#010603" }}>
          {/* Desktop phone frame decoration */}
          <div className="hidden md:flex flex-col items-center gap-4">
            <div className="text-xs text-emerald-700 mono tracking-widest uppercase">SmartCane E20 · AgriTech Platform</div>
          </div>

          {/* Phone container */}
          <div className="relative w-full h-full md:w-[390px] md:h-[844px] md:rounded-[3rem] overflow-hidden flex flex-col"
            style={{
              background: "#030b04",
              boxShadow: "0 0 0 1px rgba(52,211,153,0.08), 0 0 80px rgba(16,185,129,0.15), 0 40px 120px rgba(0,0,0,0.8)"
            }}>

            {/* Status bar */}
            {screen !== "landing" && (
              <div className="flex items-center justify-between px-6 pt-3 pb-1 shrink-0">
                <span className="mono text-[11px] text-emerald-400/50">
                  {new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </span>
                <div className="flex items-center gap-2">
                  <Signal size={12} className="text-emerald-400/50" />
                  <Wifi size={12} className="text-emerald-400/50" />
                  <div className="flex items-center gap-0.5">
                    {[3, 5, 7, 9].map(h => <div key={h} className="w-0.5 rounded-full bg-emerald-400/50" style={{ height: h }} />)}
                  </div>
                </div>
              </div>
            )}

            {/* Screen content */}
            <div className="flex-1 relative overflow-hidden">
              <div key={screen} className="absolute inset-0 fade-slide">
                {renderScreen()}
              </div>

              {/* Chatbot overlay */}
              {chatOpen && <ChatBot onClose={() => setChatOpen(false)} />}
            </div>

            {/* Bottom navigation */}
            {showNav && <BottomNav active={screen} navigate={navigate} />}

            {/* Chat FAB */}
            {showChatFab && !chatOpen && (
              <button
                onClick={() => setChatOpen(true)}
                className="absolute pulse-glow"
                style={{
                  bottom: showNav ? 82 : 24,
                  right: 20,
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 24px rgba(16,185,129,0.5)",
                  zIndex: 40,
                  transition: "bottom 0.3s ease",
                }}
              >
                <MessageCircle size={22} className="text-white" />
              </button>
            )}

            {/* Home indicator */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 rounded-full bg-emerald-500/20" />
          </div>

          {/* Desktop label */}
          <div className="hidden md:flex flex-col items-center gap-4 ml-6">
            <div className="space-y-2 text-right">
              {["AI-Powered Monitoring", "Smart Irrigation Control", "E20 Ethanol Compliance", "Real-time IoT Dashboard"].map(f => (
                <div key={f} className="flex items-center gap-2 text-xs text-emerald-600">
                  <CheckCircle size={11} className="text-emerald-500" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }
