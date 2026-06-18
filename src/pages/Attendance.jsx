import React, { useState, useEffect, useRef, useCallback } from 'react';
import { attendanceApi } from '../api/api';
import Webcam from 'react-webcam';
import {
  Camera,
  UserCheck,
  Clock,
  AlertCircle,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Info
} from 'lucide-react';

const Attendance = () => {
  const [results, setResults]           = useState([]);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [lastMarked, setLastMarked]     = useState(null);
  const [status, setStatus]             = useState('Standby');
  const [error, setError]               = useState(null);
  const [camReady, setCamReady]         = useState(false);

  const webcamRef   = useRef(null);
  const intervalRef = useRef(null);

  const startRecognition = () => {
    if (isRecognizing) return;
    setIsRecognizing(true);
    setStatus('Scanning...');
    setError(null);

    intervalRef.current = setInterval(async () => {
      if (webcamRef.current) {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          try {
            const response = await attendanceApi.recognize(imageSrc);
            const recognized = response.data.results;
            setResults(recognized);
            const markedUser = recognized.find((r) => r.status === 'Marked Present');
            if (markedUser) {
              setLastMarked(markedUser);
              setStatus('Recognized!');
              setTimeout(() => {
                setLastMarked(null);
                setStatus('Scanning...');
              }, 3000);
            }
          } catch (err) {
            console.error('Recognition error', err);
            setStatus('Error - retrying');
          }
        }
      }
    }, 2500);
  };

  const stopRecognition = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRecognizing(false);
    setStatus('Standby');
    setResults([]);
  };

  useEffect(() => () => stopRecognition(), []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">Live Attendance</h2>
        <p className="text-gray-500 font-medium">Face recognition — auto-marks attendance</p>
      </div>

      {/* Demo notice */}
      <div className="flex items-start space-x-3 bg-blue-50 border border-blue-100 p-4 rounded-2xl text-sm text-blue-800">
        <Info size={18} className="mt-0.5 shrink-0 text-blue-500" />
        <p><span className="font-bold">Demo Mode:</span> Real AI face matching runs on a server. Here, the system randomly selects a registered user who hasn't been marked today. Register users first via User Management.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Camera Panel */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`h-3 w-3 rounded-full ${isRecognizing ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
              <span className="font-bold text-gray-800">{status}</span>
            </div>
            <div className="flex items-center space-x-2 text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg uppercase">
              <Zap size={12} /><span>AI Engine</span>
            </div>
          </div>

          <div className="relative bg-gray-900 aspect-video flex items-center justify-center">
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              className="w-full h-full object-cover"
              onUserMedia={() => setCamReady(true)}
              onUserMediaError={() => setError('Camera access denied. Please allow camera permission.')}
            />
            {isRecognizing && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-green-400 rounded-lg opacity-70"></div>
                <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-black px-2 py-1 rounded-lg flex items-center space-x-1">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse inline-block"></span>
                  <span>LIVE</span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="m-4 flex items-center space-x-2 bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl text-sm font-medium">
              <AlertCircle size={16} /><span>{error}</span>
            </div>
          )}

          <div className="p-6">
            {!isRecognizing ? (
              <button
                onClick={startRecognition}
                disabled={!camReady}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center space-x-2 shadow-lg shadow-indigo-100"
              >
                <Camera size={20} /><span>START SCANNING</span>
              </button>
            ) : (
              <button
                onClick={stopRecognition}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center space-x-2"
              >
                <span>STOP SCANNING</span>
              </button>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-4">
          {lastMarked && (
            <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-[2rem] flex items-center space-x-4 animate-pulse">
              <div className="bg-emerald-500 p-3 rounded-2xl">
                <CheckCircle2 size={28} className="text-white" />
              </div>
              <div>
                <p className="font-black text-emerald-800 text-lg">{lastMarked.name}</p>
                <p className="text-emerald-600 font-medium text-sm">Attendance Marked ✓  {lastMarked.confidence}% match</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-6">
            <h3 className="text-lg font-bold mb-4 text-gray-900">Recognition Feed</h3>
            {results.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <ShieldCheck size={48} className="mx-auto mb-3 opacity-30" />
                <p className="font-medium">Start scanning to see results</p>
              </div>
            ) : (
              <div className="space-y-3">
                {results.map((r, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${r.user_id ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-200 text-gray-400'}`}>
                        <UserCheck size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{r.name}</p>
                        <p className="text-xs text-gray-400 font-medium">{r.status}</p>
                      </div>
                    </div>
                    {r.confidence > 0 && (
                      <span className="text-sm font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-xl">
                        {r.confidence}%
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live log */}
          <LiveLog />
        </div>
      </div>
    </div>
  );
};

const LiveLog = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await attendanceApi.getLogs();
        setLogs(res.data.slice(0, 6));
      } catch {}
    };
    load();
    const id = setInterval(load, 3000);
    return () => clearInterval(id);
  }, []);

  if (logs.length === 0) return null;

  return (
    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-6">
      <h3 className="text-lg font-bold mb-4 text-gray-900">Today's Log</h3>
      <div className="space-y-2">
        {logs.map((log) => (
          <div key={log.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0">
            <span className="font-semibold text-gray-800">{log.user_name}</span>
            <div className="flex items-center space-x-2 text-gray-400">
              <Clock size={12} />
              <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Attendance;
