import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboard } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  HiOutlineClipboardList, HiOutlineClock, HiOutlineCheckCircle,
  HiOutlineExclamation, HiOutlineLightningBolt, HiOutlineArrowRight
} from 'react-icons/hi';

const StatCard = ({ icon, value, label, gradient, glow, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="stat-card glass-hover"
    style={{ background: 'rgba(255,255,255,0.03)' }}
  >
    <div className="stat-glow" style={{ background: glow }} />
    <div className="relative z-10">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-xl"
        style={{ background: gradient + '25', color: 'white' }}>
        {icon}
      </div>
      <div className="text-4xl font-black text-white mb-1">{value}</div>
      <div className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</div>
    </div>
    <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-xl" style={{ background: gradient }} />
  </motion.div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    getDashboard()
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <div className="text-center">
        <div className="spinner mb-4" />
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Loading dashboard...</p>
      </div>
    </div>
  );

  const stats = data?.stats || {};
  const formatDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const isOverdue = d => d && new Date(d) < new Date();

  const statCards = [
    { icon: <HiOutlineClipboardList />, value: stats.total || 0, label: 'Total Tasks', gradient: 'linear-gradient(135deg,#7c3aed,#9333ea)', glow: 'rgba(124,58,237,0.6)', delay: 0 },
    { icon: <HiOutlineClock />, value: stats.inProgress || 0, label: 'In Progress', gradient: 'linear-gradient(135deg,#2563eb,#3b82f6)', glow: 'rgba(37,99,235,0.6)', delay: 0.05 },
    { icon: <HiOutlineCheckCircle />, value: stats.done || 0, label: 'Completed', gradient: 'linear-gradient(135deg,#059669,#10b981)', glow: 'rgba(5,150,105,0.6)', delay: 0.1 },
    { icon: <HiOutlineLightningBolt />, value: stats.todo || 0, label: 'To Do', gradient: 'linear-gradient(135deg,#d97706,#f59e0b)', glow: 'rgba(217,119,6,0.6)', delay: 0.15 },
    { icon: <HiOutlineExclamation />, value: stats.overdue || 0, label: 'Overdue', gradient: 'linear-gradient(135deg,#dc2626,#ef4444)', glow: 'rgba(220,38,38,0.6)', delay: 0.2 },
  ];

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">
          Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Here's what's happening with your tasks today
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid gap-4 mb-8 stats-grid" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
        {statCards.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* Two columns */}
      <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {/* Recent Tasks */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
          className="glass p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-white">Recent Tasks</h2>
            <span className="badge badge-todo">{data?.recentTasks?.length || 0} tasks</span>
          </div>
          {data?.recentTasks?.length > 0 ? (
            <div className="space-y-3">
              {data.recentTasks.slice(0, 6).map(task => (
                <div key={task._id}
                  className="task-card cursor-pointer"
                  onClick={() => navigate(`/projects/${task.project?._id}`)}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-sm font-semibold text-white leading-tight">{task.title}</p>
                    <span className={`badge badge-${task.status} flex-shrink-0`}>{task.status}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    {task.dueDate && (
                      <span className="text-xs" style={{ color: isOverdue(task.dueDate) && task.status !== 'done' ? '#f87171' : 'rgba(255,255,255,0.35)' }}>
                        📅 {formatDate(task.dueDate)}
                      </span>
                    )}
                    {task.project && (
                      <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>📁 {task.project.name}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="text-4xl mb-3">📋</div>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>No tasks yet. Create a project to get started!</p>
            </div>
          )}
        </motion.div>

        {/* Overdue + Priority */}
        <div className="flex flex-col gap-6">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="glass p-6 flex-1">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold" style={{ color: '#f87171' }}>⚠️ Overdue Tasks</h2>
              <span className="badge badge-overdue">{data?.overdueTasksList?.length || 0}</span>
            </div>
            {data?.overdueTasksList?.length > 0 ? (
              <div className="space-y-3">
                {data.overdueTasksList.slice(0, 4).map(task => (
                  <div key={task._id}
                    className="task-card cursor-pointer"
                    style={{ borderLeft: '3px solid rgba(248,113,113,0.5)' }}
                    onClick={() => navigate(`/projects/${task.project?._id}`)}>
                    <p className="text-sm font-semibold text-white mb-1">{task.title}</p>
                    <div className="flex items-center gap-2">
                      <span className="badge badge-overdue">overdue</span>
                      <span className="text-xs" style={{ color: '#f87171' }}>📅 {formatDate(task.dueDate)}</span>
                      {task.assignee && <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>👤 {task.assignee.name}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">✅</div>
                <p className="text-sm" style={{ color: 'rgba(52,211,153,0.8)' }}>No overdue tasks. Great job!</p>
              </div>
            )}
          </motion.div>

          {/* Priority Breakdown */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="glass p-6">
            <h2 className="text-lg font-bold text-white mb-5">Priority Breakdown</h2>
            <div className="space-y-4">
              {[
                { label: 'High', value: data?.priority?.high || 0, color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
                { label: 'Medium', value: data?.priority?.medium || 0, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
                { label: 'Low', value: data?.priority?.low || 0, color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
              ].map(({ label, value, color, bg }) => {
                const total = (data?.priority?.high || 0) + (data?.priority?.medium || 0) + (data?.priority?.low || 0);
                const pct = total ? Math.round((value / total) * 100) : 0;
                return (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span style={{ color: 'rgba(255,255,255,0.6)' }}>{label}</span>
                      <span className="font-bold" style={{ color }}>{value}</span>
                    </div>
                    <div className="progress-track">
                      <motion.div className="progress-fill" initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }} transition={{ delay: 0.5, duration: 0.8 }}
                        style={{ background: `linear-gradient(90deg, ${color}aa, ${color})` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
