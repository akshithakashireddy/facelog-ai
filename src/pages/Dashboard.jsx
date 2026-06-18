import React, { useState, useEffect } from 'react';
import { dashboardApi, attendanceApi } from '../api/api';
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  Calendar, 
  Download, 
  TrendingUp,
  Clock,
  PieChart as PieChartIcon
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, logsRes] = await Promise.all([
        dashboardApi.getStats(),
        attendanceApi.getLogs()
      ]);
      setStats(statsRes.data);
      setLogs(logsRes.data.slice(0, 8));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await attendanceApi.exportCsv();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      console.error(err);
    }
  };

  const pieData = [
    { name: 'Present', value: stats?.present_today || 0, color: '#10b981' },
    { name: 'Absent', value: stats?.absent_today || 0, color: '#f43f5e' },
  ];

  if (loading) return <div className="space-y-8 animate-pulse">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-3xl"></div>)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 h-96 bg-gray-200 rounded-3xl"></div>
      <div className="h-96 bg-gray-200 rounded-3xl"></div>
    </div>
  </div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">System Overview</h2>
          <p className="text-gray-500 font-medium">Real-time attendance analytics and logs</p>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center space-x-2 bg-white border border-gray-200 hover:border-indigo-500 text-gray-700 font-bold py-2.5 px-5 rounded-2xl transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5"
        >
          <Download size={18} className="text-indigo-600" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Staff" value={stats ? stats.total_users : 0} icon={<Users />} color="bg-indigo-600" sub="Registered baseline" />
        <StatCard title="Present Today" value={stats ? stats.present_today : 0} icon={<UserCheck />} color="bg-emerald-500" sub="Verified via Biometrics" />
        <StatCard title="Absent Today" value={stats ? stats.absent_today : 0} icon={<UserPlus />} color="bg-rose-500" sub="Pending check-in" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold tracking-tight">Attendance Volume (7 Days)</h3>
            <div className="flex items-center space-x-2 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg text-xs font-black uppercase">
              <TrendingUp size={14} />
              <span>Real-time Data</span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={(stats && stats.trends) ? stats.trends : []}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={3} fill="url(#colorTrend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <h3 className="text-xl font-bold tracking-tight mb-6 self-start">Daily Ratio</h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-gray-900">{Math.round((stats?.present_today / (stats?.total_users || 1)) * 100)}%</span>
              <span className="text-[10px] font-bold text-gray-400 uppercase">Present</span>
            </div>
          </div>
          <div className="w-full space-y-3 mt-4">
             {pieData.map(item => (
               <div key={item.name} className="flex items-center justify-between text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <div className="h-3 w-3 rounded-full" style={{backgroundColor: item.color}}></div>
                    <span className="text-gray-500">{item.name}</span>
                  </div>
                  <span className="text-gray-900">{item.value}</span>
               </div>
             ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
         <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold tracking-tight">Recent Live Logs</h3>
            <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Auto-updating</span>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {logs.map(log => (
              <div key={log.id} className="p-5 bg-gray-50 rounded-3xl border border-gray-100 hover:bg-white hover:shadow-lg transition-all duration-300 group">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-10 w-10 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-all">
                    <UserCheck size={20} />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-gray-900 truncate">{log.user_name}</p>
                    <p className="text-[10px] text-gray-400 font-black uppercase italic">{log.status}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500 font-medium bg-white p-2 rounded-xl border border-gray-100">
                  <div className="flex items-center">
                    <Clock size={12} className="mr-1" />
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <span>{new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, sub }) => (
  <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-start space-x-6 group transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
    <div className={`p-4 rounded-2xl ${color} text-white shadow-lg shadow-gray-200 transition-transform duration-500 group-hover:rotate-12`}>
      {React.cloneElement(icon, { size: 28 })}
    </div>
    <div>
      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">{title}</p>
      <h4 className="text-3xl font-black text-gray-900 tracking-tight">{value || 0}</h4>
      <p className="text-xs text-gray-400 font-medium mt-1">{sub}</p>
    </div>
  </div>
);

export default Dashboard;
