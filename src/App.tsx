/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  Settings, 
  Activity, 
  MessageSquare, 
  ExternalLink, 
  Loader2,
  ShieldCheck,
  Cpu,
  Globe
} from 'lucide-react';

export default function App() {
  const [status, setStatus] = useState<{ ready: boolean; error: string | null }>({ ready: false, error: null });
  const [activeTab, setActiveTab] = useState<'overview' | 'console'>('overview');

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/status');
        const data = await res.json();
        setStatus(data);
      } catch (e) {
        console.error("Failed to fetch status", e);
      }
    };

    const interval = setInterval(checkStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Terminal className="w-5 h-5 text-black" />
            </div>
            <span className="font-bold tracking-tight text-xl">OpenClaw <span className="text-emerald-500">Cloud</span></span>
          </div>
          
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeTab === 'overview' ? 'bg-emerald-500 text-black' : 'hover:bg-white/5'}`}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab('console')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeTab === 'console' ? 'bg-emerald-500 text-black' : 'hover:bg-white/5'}`}
            >
              Console
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono">
              <div className={`w-2 h-2 rounded-full ${status.ready ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              {status.ready ? 'GATEWAY ONLINE' : 'INITIALIZING...'}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' ? (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Hero Section */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-gradient-to-br from-emerald-500/10 to-transparent p-8 rounded-3xl border border-emerald-500/20">
                    <h1 className="text-4xl font-bold tracking-tight mb-4">
                      Welcome to the <span className="text-emerald-500">OpenClaw</span> Simulation
                    </h1>
                    <p className="text-zinc-400 text-lg max-w-2xl leading-relaxed">
                      This environment is running a live instance of the OpenClaw Gateway. 
                      It has been automatically configured with your Gemini API key to act as a powerful AI agent hub.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-4">
                      <button 
                        onClick={() => setActiveTab('console')}
                        className="bg-emerald-500 text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-400 transition-colors"
                      >
                        Open Console <ExternalLink className="w-4 h-4" />
                      </button>
                      <a 
                        href="https://openclaw.cc/start/getting-started.html" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-white/5 border border-white/10 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-white/10 transition-colors"
                      >
                        Documentation <Globe className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FeatureCard 
                      icon={<ShieldCheck className="text-emerald-500" />}
                      title="Secure Gateway"
                      description="All communications are routed through the local gateway with token-based authentication."
                    />
                    <FeatureCard 
                      icon={<Cpu className="text-emerald-500" />}
                      title="Gemini Powered"
                      description="Integrated with Google Gemini for advanced reasoning and multi-modal capabilities."
                    />
                  </div>
                </div>

                <div className="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 flex flex-col">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-500" />
                    System Status
                  </h3>
                  
                  <div className="space-y-6 flex-1">
                    <StatusItem label="Gateway Process" status={status.ready ? 'running' : 'starting'} />
                    <StatusItem label="WebSocket Server" status={status.ready ? 'online' : 'waiting'} />
                    <StatusItem label="Gemini Integration" status="active" />
                    <StatusItem label="Onboarding Wizard" status="completed" />
                  </div>

                  {!status.ready && !status.error && (
                    <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
                      <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
                      <span className="text-sm text-emerald-500 font-medium">Booting OpenClaw...</span>
                    </div>
                  )}

                  {status.error && (
                    <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                      <p className="text-sm text-red-500 font-medium">{status.error}</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Quick Actions */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ActionCard 
                  icon={<MessageSquare className="w-5 h-5" />}
                  title="Test Message"
                  description="Send a test message via CLI simulation"
                />
                <ActionCard 
                  icon={<Settings className="w-5 h-5" />}
                  title="Config Editor"
                  description="Modify openclaw.json parameters"
                />
                <ActionCard 
                  icon={<Terminal className="w-5 h-5" />}
                  title="Logs Viewer"
                  description="Stream real-time gateway logs"
                />
              </section>
            </motion.div>
          ) : (
            <motion.div 
              key="console"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="h-[calc(100vh-160px)] w-full bg-zinc-900 rounded-3xl border border-white/5 overflow-hidden relative"
            >
              {!status.ready ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-10">
                  <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
                  <h2 className="text-2xl font-bold">Waiting for Gateway...</h2>
                  <p className="text-zinc-500 mt-2">The console will be available once the gateway is online.</p>
                </div>
              ) : (
                <iframe 
                  src="/console" 
                  className="w-full h-full border-none"
                  title="OpenClaw Console"
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-zinc-500 text-sm">
        <p>© 2026 OpenClaw Simulation Environment</p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">Terms</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">Support</a>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-zinc-900/50 border border-white/5 p-6 rounded-2xl hover:border-emerald-500/30 transition-colors group">
      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-4 group-hover:bg-emerald-500/10 transition-colors">
        {icon}
      </div>
      <h3 className="font-bold mb-2">{title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
    </div>
  );
}

function StatusItem({ label, status }: { label: string; status: 'running' | 'starting' | 'online' | 'waiting' | 'active' | 'completed' }) {
  const colors = {
    running: 'text-emerald-500 bg-emerald-500/10',
    online: 'text-emerald-500 bg-emerald-500/10',
    active: 'text-emerald-500 bg-emerald-500/10',
    completed: 'text-emerald-500 bg-emerald-500/10',
    starting: 'text-amber-500 bg-amber-500/10',
    waiting: 'text-zinc-500 bg-zinc-500/10',
  };

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-zinc-400">{label}</span>
      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${colors[status]}`}>
        {status}
      </span>
    </div>
  );
}

function ActionCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <button className="flex items-center gap-4 p-4 bg-zinc-900/30 border border-white/5 rounded-2xl hover:bg-white/5 transition-all text-left group">
      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-black transition-all">
        {icon}
      </div>
      <div>
        <h4 className="font-bold text-sm">{title}</h4>
        <p className="text-xs text-zinc-500">{description}</p>
      </div>
    </button>
  );
}
