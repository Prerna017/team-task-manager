import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjects, createProject, deleteProject } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineFolder, HiOutlineUsers, HiOutlineClipboard, HiOutlineX } from 'react-icons/hi';
import toast from 'react-hot-toast';

const COLORS = ['#7c3aed','#2563eb','#ec4899','#059669','#d97706','#dc2626','#0891b2','#7c3aed'];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#7c3aed' });
  const [creating, setCreating] = useState(false);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const fetch = () => {
    getProjects().then(r => setProjects(r.data.data)).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(fetch, []);

  const handleCreate = async e => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setCreating(true);
    try {
      await createProject(form);
      toast.success('Project created! 🎉');
      setShowModal(false);
      setForm({ name: '', description: '', color: '#7c3aed' });
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally { setCreating(false); }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try { await deleteProject(id); toast.success('Project deleted'); fetch(); }
    catch { toast.error('Failed to delete project'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <div className="text-center"><div className="spinner mb-4" />
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Loading projects...</p>
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Projects</h1>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
            {projects.length} project{projects.length !== 1 ? 's' : ''} total
          </p>
        </div>
        {isAdmin && (
          <motion.button id="create-project-btn" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            className="btn-gradient flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm"
            onClick={() => setShowModal(true)}>
            <HiOutlinePlus size={18} /> <span>New Project</span>
          </motion.button>
        )}
      </motion.div>

      {/* Grid */}
      {projects.length > 0 ? (
        <div className="projects-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px,1fr))', gap: 20 }}>
          {projects.map((p, i) => {
            const progress = p.taskCounts?.total ? Math.round((p.taskCounts.done / p.taskCounts.total) * 100) : 0;
            return (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4, scale: 1.01 }}
                className="glass cursor-pointer relative overflow-hidden"
                style={{ padding: '0' }}
                onClick={() => navigate(`/projects/${p._id}`)}
              >
                {/* Color bar */}
                <div className="h-1.5 w-full" style={{ background: p.color || '#7c3aed' }} />
                <div className="p-6">
                  {/* Title row */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: (p.color || '#7c3aed') + '25' }}>
                        <HiOutlineFolder size={18} style={{ color: p.color || '#7c3aed' }} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white leading-tight">{p.name}</h3>
                        <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                          {p.owner?.name && `by ${p.owner.name}`}
                        </p>
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        className="p-1.5 rounded-lg transition-all opacity-50 hover:opacity-100"
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}
                        onClick={e => handleDelete(e, p._id)}
                        title="Delete project"
                      >
                        <HiOutlineTrash size={14} />
                      </button>
                    )}
                  </div>

                  {p.description && (
                    <p className="text-xs mb-4 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
                      {p.description.slice(0, 90)}{p.description.length > 90 ? '...' : ''}
                    </p>
                  )}

                  {/* Stats row */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      <HiOutlineClipboard size={13} />
                      <span>{p.taskCounts?.total || 0} tasks</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(52,211,153,0.7)' }}>
                      ✓ {p.taskCounts?.done || 0} done
                    </div>
                    {p.members?.length > 0 && (
                      <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                        <HiOutlineUsers size={13} />
                        <span>{p.members.length}</span>
                      </div>
                    )}
                  </div>

                  {/* Member avatars */}
                  {p.members?.length > 0 && (
                    <div className="flex items-center mb-4">
                      {p.members.slice(0, 5).map((m, idx) => (
                        <div key={m._id} title={m.name} className="avatar avatar-sm"
                          style={{ marginLeft: idx ? -8 : 0, border: '2px solid var(--bg2)', fontSize: 10 }}>
                          {m.name?.[0]?.toUpperCase()}
                        </div>
                      ))}
                      {p.members.length > 5 && (
                        <div className="avatar avatar-sm" style={{ marginLeft: -8, fontSize: 9, background: 'rgba(255,255,255,0.1)' }}>
                          +{p.members.length - 5}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Progress */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      <span>Progress</span><span className="font-semibold" style={{ color: p.color || '#7c3aed' }}>{progress}%</span>
                    </div>
                    <div className="progress-track">
                      <motion.div className="progress-fill" initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }} transition={{ delay: 0.3 + i * 0.05, duration: 0.8 }}
                        style={{ background: `linear-gradient(90deg, ${p.color || '#7c3aed'}aa, ${p.color || '#7c3aed'})` }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
          <div className="text-6xl mb-4">📁</div>
          <h3 className="text-xl font-bold text-white mb-2">No projects yet</h3>
          <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
            {isAdmin ? 'Create your first project to get started' : 'Ask an admin to add you to a project'}
          </p>
          {isAdmin && (
            <button className="btn-gradient px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 mx-auto"
              onClick={() => setShowModal(true)}>
              <HiOutlinePlus size={16} /> Create First Project
            </button>
          )}
        </motion.div>
      )}

      {/* Create Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}>
            <motion.div className="modal" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <h2 className="text-lg font-bold text-white">Create New Project</h2>
                <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg" style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)' }}>
                  <HiOutlineX size={18} />
                </button>
              </div>
              <form onSubmit={handleCreate}>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="form-label">Project Name *</label>
                    <input id="project-name" className="form-input" value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })} placeholder="My Awesome Project" required />
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <textarea id="project-description" className="form-textarea" value={form.description}
                      onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Brief description of the project..." />
                  </div>
                  <div>
                    <label className="form-label">Brand Color</label>
                    <div className="flex gap-2 flex-wrap">
                      {COLORS.map(c => (
                        <button type="button" key={c} onClick={() => setForm({ ...form, color: c })}
                          className="w-8 h-8 rounded-full transition-all"
                          style={{ background: c, border: form.color === c ? '3px solid white' : '3px solid transparent',
                            transform: form.color === c ? 'scale(1.15)' : 'scale(1)' }} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3 p-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                  <button type="button" onClick={() => setShowModal(false)}
                    className="px-5 py-2 rounded-xl text-sm font-semibold transition-all"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)' }}>
                    Cancel
                  </button>
                  <button type="submit" id="project-submit" disabled={creating}
                    className="btn-gradient px-5 py-2 rounded-xl text-sm font-semibold"
                    style={{ opacity: creating ? 0.7 : 1 }}>
                    {creating ? 'Creating...' : 'Create Project'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
