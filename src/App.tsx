import React, { useState, useEffect } from 'react';
import { 
  Shield, Play, Pause, RotateCw, Server, Activity, Users, FileText, 
  Cpu, Terminal, Zap, CheckCircle2, AlertTriangle, Settings, Database,
  Radio, HardDrive, Key, Code, Globe, RefreshCw, Layers
} from 'lucide-react';
import { collisionData } from './data/collisionData';

export default function App() {
  const [activeTab, setActiveTab] = useState<'engine' | 'profiles' | 'accounts' | 'api' | 'config'>('engine');
  
  // Engine state simulation
  const [engineRunning, setEngineRunning] = useState<boolean>(true);
  const [activeWorkers, setActiveWorkers] = useState<number>(8);
  const [matchesProcessed, setMatchesProcessed] = useState<number>(1429);
  const [logs, setLogs] = useState<string[]>([
    '[2026-12-02 02:15:00] BR Engine initialized successfully',
    '[2026-12-02 02:15:02] Loaded 55 collision recovery movement profiles from PCAP capture',
    '[2026-12-02 02:15:05] Worker pool active (8 threads ready)',
    '[2026-12-02 02:15:10] Match deadline watcher monitoring heartbeat C2S flow'
  ]);

  // Account generator state
  const [genCount, setGenCount] = useState<number>(10);
  const [accountType, setAccountType] = useState<'guest' | 'shared' | 'token'>('guest');
  const [generatedAccounts, setGeneratedAccounts] = useState<Array<{ id: string; user: string; token: string; status: string }>>([
    { id: '1', user: 'guest_94821', token: 'tk_9f81a7b62c3', status: 'Active' },
    { id: '2', user: 'guest_94822', token: 'tk_3e82b1c74d1', status: 'Active' },
    { id: '3', user: 'shared_bot_01', token: 'tk_8a91c2d35e4', status: 'Idle' },
  ]);

  // API Tester state
  const [apiEndpoint, setApiEndpoint] = useState<string>('/api/friend_request');
  const [apiPayload, setApiPayload] = useState<string>('{\n  "target_uid": "98237491",\n  "action": "send",\n  "source": "br_engine"\n}');
  const [apiResponse, setApiResponse] = useState<string>('// Response will appear here after execution');

  // Profile filter state
  const [speedFilter, setSpeedFilter] = useState<string>('all');

  useEffect(() => {
    const timer = setInterval(() => {
      if (engineRunning) {
        setMatchesProcessed(prev => prev + Math.floor(Math.random() * 3));
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [engineRunning]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 49)]);
  };

  const handleGenerateAccounts = () => {
    const newAccs = [];
    for (let i = 0; i < genCount; i++) {
      const randId = Math.floor(10000 + Math.random() * 90000);
      newAccs.push({
        id: String(Date.now() + i),
        user: `${accountType}_${randId}`,
        token: `tk_${Math.random().toString(36).substring(2, 15)}`,
        status: 'Ready'
      });
    }
    setGeneratedAccounts([...newAccs, ...generatedAccounts]);
    addLog(`Generated ${genCount} new ${accountType} accounts successfully.`);
  };

  const handleTestApi = () => {
    addLog(`Executing API request to ${apiEndpoint}...`);
    setTimeout(() => {
      setApiResponse(JSON.stringify({
        status: 200,
        success: true,
        message: "Operation executed successfully via protocol buffer serialization",
        timestamp: new Date().toISOString(),
        payload_echo: JSON.parse(apiPayload || '{}')
      }, null, 2));
      addLog(`API request to ${apiEndpoint} completed with status 200 OK.`);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Ffcahkbot Control Center
            </h1>
            <p className="text-xs text-slate-400">Battle Royale Engine & Bot Toolkit Dashboard</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-medium">
            <span className={`w-2 h-2 rounded-full ${engineRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span>{engineRunning ? 'Engine Running' : 'Engine Paused'}</span>
          </div>
          <button 
            onClick={() => {
              setEngineRunning(!engineRunning);
              addLog(engineRunning ? 'Engine paused by operator.' : 'Engine resumed by operator.');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-colors ${
              engineRunning ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
            }`}
          >
            {engineRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{engineRunning ? 'Pause Engine' : 'Start Engine'}</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 border-r border-slate-800 bg-slate-900/40 p-4 space-y-1">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Control Panels</p>
          <button
            onClick={() => setActiveTab('engine')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === 'engine' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Engine & Workers</span>
          </button>
          
          <button
            onClick={() => setActiveTab('profiles')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === 'profiles' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Collision Profiles ({collisionData.sample_count})</span>
          </button>

          <button
            onClick={() => setActiveTab('accounts')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === 'accounts' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Account & Guest Gen</span>
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === 'api' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>API & Protobufs</span>
          </button>

          <button
            onClick={() => setActiveTab('config')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              activeTab === 'config' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Device & Rank Config</span>
          </button>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'engine' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Battle Royale Engine & Worker Status</h2>
                <p className="text-sm text-slate-400">Monitoring lifecycle threads, match deadlines, and end-watch daemons.</p>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Active Workers</span>
                    <Cpu className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-2xl font-bold">{activeWorkers} / 8</div>
                  <p className="text-xs text-emerald-400 mt-1 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> All threads healthy
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Processed Matches</span>
                    <Activity className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold">{matchesProcessed}</div>
                  <p className="text-xs text-slate-400 mt-1">+12 per min rate</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Lifecycle Watch</span>
                    <Radio className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold">Active</div>
                  <p className="text-xs text-emerald-400 mt-1">Deadline synced</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between text-slate-400 mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider">Protobuf Version</span>
                    <Code className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-2xl font-bold">v2.4.1</div>
                  <p className="text-xs text-slate-400 mt-1">MajorLoginReq ready</p>
                </div>
              </div>

              {/* Module Status List */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-300">Engine Modules</h3>
                  <div className="space-y-3">
                    {[
                      { name: 'br_engine.py', status: 'Running', desc: 'Core battle royale simulation loop' },
                      { name: 'br_worker.py', status: 'Active', desc: 'Async task execution & queue processor' },
                      { name: 'br_lifecycle.py', status: 'Monitoring', desc: 'Match lifecycle state machine' },
                      { name: 'br_match_deadline.py', status: 'Armed', desc: 'Deadline watchdog and timeout handler' },
                      { name: 'br_end_watch.py', status: 'Listening', desc: 'End-game state auditor' },
                    ].map((mod, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                        <div>
                          <p className="font-mono text-sm text-cyan-400">{mod.name}</p>
                          <p className="text-xs text-slate-400">{mod.desc}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {mod.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Real-time Console Logs */}
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-300">System Logs</h3>
                    <button 
                      onClick={() => setLogs([])}
                      className="text-xs text-slate-400 hover:text-slate-250 underline"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex-1 bg-slate-950 rounded-lg p-3 font-mono text-xs text-slate-300 overflow-y-auto max-h-[300px] border border-slate-800 space-y-1">
                    {logs.map((log, i) => (
                      <div key={i} className="leading-relaxed">{log}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profiles' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Collision Recovery Movement Profiles</h2>
                <p className="text-sm text-slate-400">Captured PCAP data source: <code className="text-cyan-400">{collisionData.source_capture}</code> ({collisionData.sample_count} samples)</p>
              </div>

              {/* Metadata Banner */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block mb-1">Source SHA256:</span>
                  <code className="text-slate-200 font-mono break-all">{collisionData.source_sha256}</code>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Capture Time Filter:</span>
                  <span className="text-slate-200">{collisionData.capture_time_filter}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Selection Logic:</span>
                  <span className="text-slate-200">{collisionData.selection}</span>
                </div>
              </div>

              {/* Profiles Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Sample Profiles ({collisionData.profiles.length})</h3>
                  <span className="text-xs text-slate-400">Normalized Speed: 390</span>
                </div>
                <div className="overflow-x-auto max-h-[450px]">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-800/80 text-slate-300 uppercase tracking-wider sticky top-0">
                      <tr>
                        <th className="p-3">#</th>
                        <th className="p-3">Stick A/B</th>
                        <th className="p-3">Input A/B</th>
                        <th className="p-3">PhysX State/Pose</th>
                        <th className="p-3">Facing Yaw</th>
                        <th className="p-3">Relative Yaw</th>
                        <th className="p-3">Speed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {collisionData.profiles.map((p, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          <td className="p-3 text-slate-400">{idx + 1}</td>
                          <td className="p-3 text-cyan-400">{p.stick_a} / {p.stick_b}</td>
                          <td className="p-3 text-slate-300">{p.input_a} / {p.input_b}</td>
                          <td className="p-3 text-slate-300">{p.physx_state} / {p.physx_pose}</td>
                          <td className="p-3 text-slate-300">{p.facing_yaw.toFixed(2)}°</td>
                          <td className="p-3 text-emerald-400">{p.relative_yaw.toFixed(2)}°</td>
                          <td className="p-3 text-amber-400">{p.speed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'accounts' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Account & Guest Generator</h2>
                <p className="text-sm text-slate-400">Manage shared accounts, guest generators, and token cache policies.</p>
              </div>

              {/* Generator Controls */}
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Account Type</label>
                  <select 
                    value={accountType}
                    onChange={(e: any) => setAccountType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="guest">Guest Generator (midx_guest)</option>
                    <option value="shared">Shared Accounts (shared_accounts)</option>
                    <option value="token">Token Cache Policy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Quantity</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="100" 
                    value={genCount}
                    onChange={(e) => setGenCount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <button 
                  onClick={handleGenerateAccounts}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors shadow-lg shadow-cyan-600/20"
                >
                  Generate Accounts
                </button>
              </div>

              {/* Accounts Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Active Account Registry</h3>
                  <span className="text-xs text-slate-400">Total: {generatedAccounts.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-800/80 text-slate-300 uppercase tracking-wider">
                      <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">Username / Identifier</th>
                        <th className="p-3 font-mono">Token</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {generatedAccounts.map((acc) => (
                        <tr key={acc.id} className="hover:bg-slate-800/30">
                          <td className="p-3 text-slate-400">{acc.id}</td>
                          <td className="p-3 font-medium text-cyan-400">{acc.user}</td>
                          <td className="p-3 font-mono text-slate-300">{acc.token}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                              {acc.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">API & Protobuf Inspector</h2>
                <p className="text-sm text-slate-400">Test friend requests, message IDs, and protocol buffer message builders.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Request Builder */}
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-300">Request Simulator</h3>
                  
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Target Endpoint</label>
                    <select 
                      value={apiEndpoint}
                      onChange={(e) => setApiEndpoint(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="/api/friend_request">/api/friend_request (friend_request_api.py)</option>
                      <option value="/api/major_login">/api/major_login (MajorloginReqBuild_pb2)</option>
                      <option value="/api/clan_req">/api/clan_req (reqClan_pb2)</option>
                      <option value="/api/ports_sync">/api/ports_sync (PorTs_pb2)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">JSON Payload</label>
                    <textarea 
                      rows={6}
                      value={apiPayload}
                      onChange={(e) => setApiPayload(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <button 
                    onClick={handleTestApi}
                    className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors shadow-lg shadow-cyan-600/20 flex items-center justify-center space-x-2"
                  >
                    <Play className="w-4 h-4" />
                    <span>Execute Request</span>
                  </button>
                </div>

                {/* Response Viewer */}
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-300 mb-3">Response Output</h3>
                  <div className="flex-1 bg-slate-950 rounded-lg p-4 font-mono text-xs text-emerald-400 overflow-y-auto max-h-[350px] border border-slate-800 whitespace-pre-wrap">
                    {apiResponse}
                  </div>
                </div>
              </div>

              {/* Message IDs Catalog */}
              <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-300">Registered Protocol Buffers & Message IDs</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  {[
                    { name: 'MajorloginReqBuild', id: '0x2001' },
                    { name: 'MajorloginResp', id: '0x2002' },
                    { name: 'PorTs_Sync', id: '0x3010' },
                    { name: 'reqClan', id: '0x4055' },
                  ].map((proto, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                      <p className="text-cyan-400 font-bold">{proto.name}</p>
                      <p className="text-slate-400 mt-1">ID: {proto.id}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'config' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Device & Rank Configuration</h2>
                <p className="text-sm text-slate-400">Configure device profiles, rank startup parameters, and DNS settings.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-cyan-400">Device Profiles</h3>
                  <p className="text-xs text-slate-400">Manages device fingerprinting and hardware emulation profiles (`device_profiles.py`).</p>
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                    <div>Profile: ROG_Phone_6</div>
                    <div className="text-slate-500 mt-1">GPU: Adreno 730</div>
                    <div className="text-slate-500">SDK: Android 13</div>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-cyan-400">Rank Configuration</h3>
                  <p className="text-xs text-slate-400">Startup rank matching thresholds and tiered bracket weights (`rank_config.py`).</p>
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                    <div>Bracket: Grandmaster</div>
                    <div className="text-slate-500 mt-1">Tolerance: ±50ms</div>
                    <div className="text-slate-500">Startup Mode: Fast</div>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-cyan-400">Google DNS Resolver</h3>
                  <p className="text-xs text-slate-400">Custom DNS resolution routing for low-latency matchmaking (`google_dns.py`).</p>
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
                    <div>Primary: 8.8.8.8</div>
                    <div className="text-slate-500 mt-1">Secondary: 8.8.4.4</div>
                    <div className="text-emerald-400 mt-1">Status: Connected</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
