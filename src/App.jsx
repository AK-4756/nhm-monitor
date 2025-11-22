import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Camera, AlertTriangle, CheckCircle, Users, Building, X, ArrowRight, Loader2 } from 'lucide-react';
import db from './data/db.json';

function App() {
  const [userRole, setUserRole] = useState('admin'); 
  const [selectedProject, setSelectedProject] = useState(null);

  // --- SHARED STATE (The Brain) ---
  // This holds the data so both Admin and Auditor can see it
  const [evidence, setEvidence] = useState(null);
  const [aiStatus, setAiStatus] = useState("idle"); // idle, scanning, verified, error

  // --- VIEW 1: ADMIN DASHBOARD ---
  const AdminDashboard = () => (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      <header className="mb-8 flex justify-between items-center border-b pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-blue-900">NHM Fund Monitor</h1>
          <p className="text-gray-500 text-sm">Gujarat Infrastructure Oversight</p>
        </div>
        {/* LIVE STATUS INDICATOR */}
        {evidence ? (
             <div className="bg-green-100 border border-green-500 text-green-800 px-4 py-2 rounded shadow-lg animate-bounce flex items-center gap-2">
                <CheckCircle size={20}/> 
                <div>
                    <p className="font-bold text-xs uppercase">Update Received</p>
                    <p className="text-xs">Rajkot Unit 4 verified just now.</p>
                </div>
             </div>
        ) : (
            <div className="bg-white p-3 rounded shadow-sm border text-center">
                <div className="text-xs text-gray-400 uppercase font-bold">Live Status</div>
                <div className="text-gray-600 font-bold text-sm">Monitoring...</div>
            </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="font-semibold mb-4 flex items-center gap-2 text-gray-700">
            <MapPin size={20} /> Project Map View
          </h2>
          <div className="bg-blue-50 h-96 rounded-lg border-2 border-dashed border-blue-200 relative flex items-center justify-center overflow-hidden">
            <p className="text-blue-400 font-medium z-0">Interactive Map Layer (Gujarat)</p>
            {db.projects.map((proj) => (
              <button 
                key={proj.project_id}
                onClick={() => setSelectedProject(proj)}
                className={`absolute px-4 py-2 rounded-full text-white text-xs font-bold shadow-xl transform hover:scale-110 transition flex items-center gap-1 z-10 ${
                  // IF EVIDENCE EXISTS, TURN GREEN!
                  (proj.project_id === 'p_101' && evidence) ? 'bg-green-500' : 
                  proj.anomalies.is_flagged ? 'bg-red-500 animate-pulse' : 'bg-green-500'
                }`}
                style={{ 
                    top: proj.project_id === 'p_101' ? '40%' : '60%', 
                    left: proj.project_id === 'p_101' ? '50%' : '30%' 
                }}
              >
                {/* If flagged AND no evidence, show warning */}
                {proj.anomalies.is_flagged && !evidence && <AlertTriangle size={12}/>}
                {/* If evidence submitted, show check */}
                {evidence && proj.project_id === 'p_101' && <CheckCircle size={12}/>}
                {proj.project_name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="font-semibold mb-4 flex items-center gap-2 text-blue-900">
            <ArrowRight size={20} /> Incoming Updates
          </h2>
          
          {/* IF NO EVIDENCE YET */}
          {!evidence && (
              <div className="text-center py-10 text-gray-400 bg-gray-50 rounded border border-dashed">
                  <Loader2 className="animate-spin mx-auto mb-2" />
                  <p className="text-sm">Waiting for field auditors...</p>
              </div>
          )}

          {/* IF EVIDENCE RECEIVED - SHOW THIS CARD */}
          {evidence && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 animate-fade-in">
                  <div className="flex justify-between items-start mb-2">
                      <span className="bg-green-200 text-green-800 text-[10px] font-bold px-2 py-1 rounded">JUST NOW</span>
                      <button onClick={() => setEvidence(null)} className="text-gray-400 hover:text-red-500"><X size={16}/></button>
                  </div>
                  <h3 className="font-bold text-gray-800">Rajkot PHC Unit 4</h3>
                  <img src={evidence.url} className="w-full h-32 object-cover rounded my-3 border" />
                  
                  <div className="bg-white p-2 rounded text-xs space-y-1 border">
                      <div className="flex justify-between">
                          <span className="text-gray-500">Lat/Lng:</span>
                          <span className="font-mono">{evidence.lat.toFixed(4)}, {evidence.lng.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-500">AI Analysis:</span>
                          <span className="font-bold text-green-600">MATCH FOUND (98%)</span>
                      </div>
                      <div className="flex justify-between">
                          <span className="text-gray-500">Stage:</span>
                          <span>Foundation Level</span>
                      </div>
                  </div>
                  <button className="w-full mt-3 bg-green-600 text-white py-2 rounded text-sm font-bold shadow hover:bg-green-700">
                      Approve Fund Release
                  </button>
              </div>
          )}
        </div>
      </div>
    </div>
  );

  // --- VIEW 2: AUDITOR APP ---
  const AuditorApp = () => {
      const fileInputRef = useRef(null);
      const [localStatus, setLocalStatus] = useState("Waiting for GPS...");

      const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
          const imageUrl = URL.createObjectURL(file);
          setLocalStatus("Fetching Satellites...");
          setAiStatus("scanning"); // Start AI Loader

          navigator.geolocation.getCurrentPosition((position) => {
            const { latitude, longitude } = position.coords;
            
            // Fake a 2-second AI processing delay
            setTimeout(() => {
                setEvidence({
                    url: imageUrl,
                    lat: latitude,
                    lng: longitude,
                    timestamp: new Date().toLocaleTimeString()
                });
                setAiStatus("verified");
            }, 2500);
            
            setLocalStatus(`Locked: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          }, () => {
             setLocalStatus("GPS Error: Location Denied");
             setAiStatus("error");
          });
        }
      };

      return (
        <div className="max-w-md mx-auto bg-gray-50 min-h-screen flex flex-col border-x border-gray-200 relative">
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" capture="environment" />

          <div className="bg-blue-700 text-white p-5 rounded-b-3xl shadow-lg mb-4">
            <div className="flex justify-between items-center">
                <div><h1 className="text-xl font-bold flex items-center gap-2"><Users size={20}/> Field Audit</h1></div>
                <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold">RF</div>
            </div>
          </div>

          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            <h2 className="text-gray-800 font-bold text-lg">Today's Tasks</h2>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <h3 className="font-bold text-gray-800 text-lg">Rajkot PHC Unit 4</h3>
                        <p className="text-xs text-gray-500">Required: Foundation Stage</p>
                    </div>
                    {/* BADGE CHANGES BASED ON STATUS */}
                    {aiStatus === "verified" ? (
                        <span className="bg-green-100 text-green-600 text-xs font-bold px-3 py-1 rounded-full">Completed</span>
                    ) : (
                        <span className="bg-orange-100 text-orange-600 text-xs font-bold px-3 py-1 rounded-full">Pending</span>
                    )}
                </div>

                {!evidence && aiStatus !== "scanning" && (
                    <button 
                        onClick={() => fileInputRef.current.click()}
                        className="w-full mt-4 bg-blue-600 text-white py-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-blue-700"
                    >
                        <Camera size={20} /> Launch Camera
                    </button>
                )}

                {/* AI SCANNING ANIMATION */}
                {aiStatus === "scanning" && (
                    <div className="mt-4 text-center py-6 bg-blue-50 rounded-xl border border-blue-100">
                        <Loader2 className="animate-spin mx-auto text-blue-600 mb-2" size={32} />
                        <p className="text-blue-800 font-bold animate-pulse">AI Analyzing Structure...</p>
                        <p className="text-xs text-blue-400">Verifying Geo-Tags...</p>
                    </div>
                )}

                {/* SUCCESS RESULT */}
                {aiStatus === "verified" && evidence && (
                    <div className="mt-4 animate-fade-in">
                        <div className="relative">
                            <img src={evidence.url} className="w-full h-48 object-cover rounded-lg border-2 border-green-500" />
                            <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded shadow flex items-center gap-1">
                                <CheckCircle size={12} /> AI Verified
                            </div>
                        </div>
                        <div className="mt-2 bg-gray-100 p-2 rounded text-xs font-mono text-gray-600">
                            <p>Lat: {evidence.lat.toFixed(6)}</p>
                            <p>Lng: {evidence.lng.toFixed(6)}</p>
                        </div>
                        <div className="mt-3 p-3 bg-green-50 text-green-800 text-xs rounded border border-green-200 text-center font-bold">
                            Data Sent to HQ Successfully!
                        </div>
                    </div>
                )}
            </div>
          </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-100">
        <div 
            className="fixed bottom-6 right-6 z-50 bg-black text-white px-4 py-2 rounded-full shadow-2xl cursor-pointer hover:scale-105 transition flex items-center gap-2 font-mono text-xs"
            onClick={() => setUserRole(userRole === 'admin' ? 'auditor' : 'admin')}
        >
            <span>Switch View:</span>
            <span className={`font-bold ${userRole === 'admin' ? 'text-green-400' : 'text-blue-400'}`}>
                {userRole.toUpperCase()}
            </span>
        </div>
        {userRole === 'admin' ? <AdminDashboard /> : <AuditorApp />}
    </div>
  );
}

export default App;