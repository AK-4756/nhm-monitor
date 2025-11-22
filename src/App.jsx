import React, { useState, useRef } from 'react';
import { MapPin, Camera, CheckCircle, Users, ShieldCheck, AlertTriangle, Lock, RefreshCw } from 'lucide-react';

// --- EMBEDDED DATA ---
const INITIAL_DATA = [
  {
    project_id: "p_101",
    project_name: "Rajkot PHC Unit 4",
    district: "Rajkot",
    location: { lat: 22.3039, lng: 70.8022 },
    budget: { total: 5000000, released: 2500000 },
    status: "flagged", 
    anomaly: "Funds released for Roof, but AI detected 'Foundation Level' only.",
    evidence: null
  },
  {
    project_id: "p_102",
    project_name: "Jamnagar Community Center",
    district: "Jamnagar",
    location: { lat: 22.4707, lng: 70.0577 },
    budget: { total: 8000000, released: 8000000 },
    status: "approved",
    anomaly: null,
    evidence: null
  }
];

function App() {
  const [userRole, setUserRole] = useState('admin'); 
  const [projects, setProjects] = useState(INITIAL_DATA);
  const [selectedProject, setSelectedProject] = useState(null);
  
  // Auditor State
  const fileInputRef = useRef(null);
  const [activeUploadId, setActiveUploadId] = useState(null);
  const [tempEvidence, setTempEvidence] = useState(null);
  const [gpsStatus, setGpsStatus] = useState("Waiting...");

  // --- DEMO RESET FUNCTION ---
  const resetDemo = () => {
    if(confirm("Reset the demo for the next judge?")) {
        setProjects(INITIAL_DATA);
        setTempEvidence(null);
        setActiveUploadId(null);
        setUserRole('admin');
        alert("System Reset Successful.");
    }
  };

  // --- AUDITOR: REAL GPS ---
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      setGpsStatus("Acquiring Satellite Lock...");
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setTimeout(() => {
                setTempEvidence({
                    url: URL.createObjectURL(file),
                    lat: position.coords.latitude.toFixed(6),
                    lng: position.coords.longitude.toFixed(6),
                    timestamp: new Date().toLocaleString()
                });
                setGpsStatus("Locked");
            }, 1000);
          },
          (error) => {
            alert("⚠️ GPS Signal Weak. Using Demo Coordinates.");
            setTempEvidence({
                url: URL.createObjectURL(file),
                lat: 22.3039, lng: 70.8022,
                timestamp: new Date().toLocaleString()
            });
            setGpsStatus("Locked (Demo Mode)");
          }
        );
      }
    }
  };

  const submitEvidence = () => {
    setProjects(prev => prev.map(p => {
      if (p.project_id === activeUploadId) {
        return { ...p, status: 'review_pending', evidence: tempEvidence };
      }
      return p;
    }));
    setTempEvidence(null);
    setActiveUploadId(null);
    setGpsStatus("Waiting...");
    alert("Evidence Verified & Sent to HQ!");
    setUserRole('admin'); 
  };

  const approveFunds = (id) => {
    setProjects(prev => prev.map(p => {
      if (p.project_id === id) {
        return { 
            ...p, 
            status: 'approved', 
            budget: { ...p.budget, released: p.budget.released + 1000000 }
        };
      }
      return p;
    }));
    setSelectedProject(null);
  };

  // --- VIEW: ADMIN ---
  const AdminView = () => (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-blue-900 text-white p-4 shadow flex justify-between sticky top-0 z-20">
        <h1 className="font-bold flex items-center gap-2"><ShieldCheck/> NHM Monitor</h1>
        <div className="flex items-center gap-4">
            <button onClick={resetDemo} className="bg-blue-800 hover:bg-blue-700 p-2 rounded text-xs flex items-center gap-1">
                <RefreshCw size={14}/> Reset
            </button>
            <div className="text-right text-xs">
                <p className="opacity-70">Total Grant</p>
                <p className="font-bold text-lg">₹1.3 Cr</p>
            </div>
        </div>
      </header>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* MAP */}
        <div className="lg:col-span-2 bg-white p-4 rounded shadow border h-[400px] relative bg-blue-50 border-dashed border-blue-200 flex items-center justify-center">
            <p className="absolute top-2 left-2 text-blue-300 font-bold">Live Map Layer</p>
            {projects.map(p => (
                <button 
                    key={p.project_id}
                    onClick={() => setSelectedProject(p)}
                    className={`absolute flex flex-col items-center transition transform hover:scale-110 
                        ${p.status === 'flagged' ? 'text-red-600 animate-bounce' : 
                          p.status === 'approved' ? 'text-green-600' : 'text-yellow-600'}
                    `}
                    style={{ top: p.location.lat === 22.3039 ? '40%' : '60%', left: p.location.lng === 70.8022 ? '50%' : '30%' }}
                >
                    <MapPin size={48} fill="currentColor" />
                    <span className="bg-white px-2 py-1 text-[10px] font-bold shadow rounded">{p.project_name}</span>
                </button>
            ))}
        </div>

        {/* ACTION ITEMS */}
        <div className="bg-white p-4 rounded shadow border space-y-4">
            <h2 className="font-bold text-gray-700 flex items-center gap-2"><AlertTriangle size={18}/> Action Items</h2>
            {projects.filter(p => p.status !== 'approved').map(p => (
                <div key={p.project_id} className={`p-3 rounded border ${p.status === 'flagged' ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'}`}>
                    <div className="flex justify-between">
                        <h3 className="font-bold text-sm">{p.project_name}</h3>
                        <span className="text-[10px] font-bold px-2 py-1 rounded bg-white uppercase">{p.status.replace('_', ' ')}</span>
                    </div>
                    
                    {p.status === 'flagged' && (
                        <p className="text-xs text-red-600 mt-2 font-mono bg-red-100 p-2 rounded">
                            ⛔ Funding Halted: {p.anomaly}
                        </p>
                    )}

                    {p.status === 'review_pending' && p.evidence && (
                        <div className="mt-2 bg-white p-2 rounded border">
                            <p className="text-xs font-bold text-green-600 flex gap-1"><CheckCircle size={12}/> Evidence Received</p>
                            <img src={p.evidence.url} className="w-full h-24 object-cover rounded my-2" />
                            <div className="text-[10px] font-mono text-gray-500 mb-2 bg-gray-50 p-1 rounded">
                                📍 {p.evidence.lat}, {p.evidence.lng}
                            </div>
                            <button onClick={() => approveFunds(p.project_id)} className="w-full bg-green-600 text-white py-2 rounded text-xs font-bold hover:bg-green-700 transition">
                                Verify & Release Funds
                            </button>
                        </div>
                    )}
                </div>
            ))}
            {projects.every(p => p.status === 'approved') && (
                <div className="text-center py-10 text-gray-400">
                    <CheckCircle className="mx-auto mb-2" size={40} /> 
                    <p className="font-bold text-gray-600">All Anomalies Resolved</p>
                    <p className="text-xs">Funds released successfully.</p>
                </div>
            )}
        </div>

        {/* BLOCKCHAIN LEDGER */}
        <div className="lg:col-span-3 bg-slate-900 text-slate-300 p-4 rounded-lg shadow-lg border border-slate-700 mt-4">
            <h2 className="font-bold text-white mb-4 flex items-center gap-2">
                <Lock size={16} className="text-green-400"/> Immutable Audit Log (Blockchain)
            </h2>
            <div className="overflow-x-auto">
                <table className="w-full text-xs text-left font-mono">
                    <thead className="text-slate-500 border-b border-slate-700">
                        <tr>
                            <th className="py-2">Time</th>
                            <th className="py-2">Transaction Hash</th>
                            <th className="py-2">Action</th>
                            <th className="py-2">Amount</th>
                            <th className="py-2">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {projects.map(p => (
                            p.budget.released > 2500000 && (
                                <tr key={p.project_id} className="border-b border-slate-800 hover:bg-slate-800/50 animate-pulse">
                                    <td className="py-2 text-slate-400">{new Date().toLocaleDateString()}</td>
                                    <td className="py-2 text-blue-400">0x7f{Math.random().toString(16).substr(2, 8)}...</td>
                                    <td className="py-2 text-white">Fund Release: {p.project_name}</td>
                                    <td className="py-2 text-green-400">+₹10,00,000</td>
                                    <td className="py-2 flex items-center gap-1"><CheckCircle size={10} className="text-green-500"/> Verified</td>
                                </tr>
                            )
                        ))}
                        <tr className="border-b border-slate-800 opacity-50">
                            <td className="py-2">Previous</td>
                            <td className="py-2 text-blue-400">0x3a9b1c...</td>
                            <td className="py-2">Initial Allocation</td>
                            <td className="py-2 text-green-400">+₹25,00,000</td>
                            <td className="py-2 flex items-center gap-1"><CheckCircle size={10} className="text-green-500"/> Confirmed</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );

  // --- VIEW: AUDITOR ---
  const AuditorView = () => (
    <div className="min-h-screen bg-gray-100 pb-20">
        <header className="bg-white p-4 shadow sticky top-0 z-10">
            <h1 className="font-bold text-lg flex items-center gap-2"><Users/> Field Audit</h1>
            <p className="text-xs text-gray-500">Rajkot District</p>
        </header>

        <div className="p-4 space-y-4">
            {projects.map(p => (
                <div key={p.project_id} className="bg-white p-4 rounded-xl shadow-sm border">
                    <div className="flex justify-between mb-2">
                        <h3 className="font-bold">{p.project_name}</h3>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded ${
                            p.status === 'approved' ? 'bg-green-100 text-green-700' : 
                            p.status === 'flagged' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                            {p.status.toUpperCase()}
                        </span>
                    </div>

                    <div className="mb-4">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Fund Usage</span>
                            <span>{Math.round((p.budget.released / p.budget.total) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{width: `${(p.budget.released / p.budget.total) * 100}%`}}></div>
                        </div>
                    </div>

                    {p.status === 'flagged' && (
                        <div className="bg-gray-50 p-3 rounded border">
                             <select className="w-full mb-3 p-2 border rounded text-sm">
                                 <option>Select Milestone...</option>
                                 <option>Foundation Level</option>
                                 <option>Plinth Level</option>
                             </select>
                             
                             {!tempEvidence || activeUploadId !== p.project_id ? (
                                 <button 
                                    onClick={() => { setActiveUploadId(p.project_id); fileInputRef.current.click(); }}
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2"
                                 >
                                    <Camera size={16}/> Upload Evidence
                                 </button>
                             ) : (
                                 <div className="text-center">
                                     <img src={tempEvidence.url} className="h-32 w-full object-cover rounded mb-2 border-2 border-blue-500"/>
                                     <div className="bg-white p-2 rounded border mb-2 text-left animate-pulse">
                                         <p className="text-xs font-bold text-gray-600 flex items-center gap-1">
                                             <Lock size={12} className="text-green-500"/> Smart Map Data
                                         </p>
                                         <p className="text-[10px] font-mono text-gray-500">Lat: {tempEvidence.lat}</p>
                                         <p className="text-[10px] font-mono text-gray-500">Lng: {tempEvidence.lng}</p>
                                     </div>
                                     <button onClick={submitEvidence} className="w-full bg-green-600 text-white py-2 rounded font-bold">
                                        Submit to HQ
                                     </button>
                                 </div>
                             )}
                        </div>
                    )}
                </div>
            ))}
        </div>
        <input type="file" ref={fileInputRef} onChange={handleFile} className="hidden" accept="image/*" capture="environment" />
    </div>
  );

  return (
    <div>
        <div className="fixed bottom-4 right-4 z-50">
            <button 
                onClick={() => setUserRole(userRole === 'admin' ? 'auditor' : 'admin')}
                className="bg-black text-white px-6 py-3 rounded-full font-bold shadow-2xl hover:scale-105 transition"
            >
                Switch View: {userRole.toUpperCase()}
            </button>
        </div>
        {userRole === 'admin' ? <AdminView /> : <AuditorView />}
    </div>
  );
}

export default App;