import React, { useState, useRef } from 'react';
import { MapPin, Camera, CheckCircle, XCircle, Users, ShieldCheck, AlertTriangle } from 'lucide-react';

// --- EMBEDDED DATA (No external file needed) ---
const INITIAL_DATA = [
  {
    project_id: "p_101",
    project_name: "Rajkot PHC Unit 4",
    district: "Rajkot",
    location: { lat: 22.3039, lng: 70.8022 },
    budget: { total: 5000000, released: 2500000 },
    status: "flagged", // Options: flagged, review_pending, approved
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
  const [userRole, setUserRole] = useState('admin'); // 'admin' or 'auditor'
  const [projects, setProjects] = useState(INITIAL_DATA);
  const [selectedProject, setSelectedProject] = useState(null);
  
  // Auditor Upload State
  const fileInputRef = useRef(null);
  const [activeUploadId, setActiveUploadId] = useState(null);
  const [tempEvidence, setTempEvidence] = useState(null);

  // --- AUDITOR: Handle File Upload ---
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      setTempEvidence({
        url: URL.createObjectURL(file),
        lat: 22.3039,
        timestamp: new Date().toLocaleTimeString()
      });
    }
  };

  // --- AUDITOR: Submit Evidence ---
  const submitEvidence = () => {
    setProjects(prev => prev.map(p => {
      if (p.project_id === activeUploadId) {
        return { ...p, status: 'review_pending', evidence: tempEvidence };
      }
      return p;
    }));
    setTempEvidence(null);
    setActiveUploadId(null);
    alert("Evidence uploaded! Switching to Admin view to verify...");
    setUserRole('admin'); // Auto-switch to show the judge the update
  };

  // --- ADMIN: Approve Funds ---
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
      <header className="bg-blue-900 text-white p-4 shadow flex justify-between">
        <h1 className="font-bold flex items-center gap-2"><ShieldCheck/> NHM Monitor</h1>
        <div className="text-right text-xs">
            <p className="opacity-70">Total Grant</p>
            <p className="font-bold text-lg">₹1.3 Cr</p>
        </div>
      </header>

      <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* MAP AREA */}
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

        {/* ALERTS PANEL */}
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
                            <button onClick={() => approveFunds(p.project_id)} className="w-full bg-green-600 text-white py-2 rounded text-xs font-bold">
                                Verify & Release Funds
                            </button>
                        </div>
                    )}
                </div>
            ))}
            
            {projects.every(p => p.status === 'approved') && (
                <div className="text-center py-10 text-gray-400">
                    <CheckCircle className="mx-auto mb-2"/> All Projects on Track
                </div>
            )}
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

                    {/* Progress Bar */}
                    <div className="mb-4">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Fund Usage</span>
                            <span>{Math.round((p.budget.released / p.budget.total) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-600 h-2 rounded-full" style={{width: `${(p.budget.released / p.budget.total) * 100}%`}}></div>
                        </div>
                    </div>

                    {/* Action Buttons */}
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
        <input type="file" ref={fileInputRef} onChange={handleFile} className="hidden" accept="image/*" />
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