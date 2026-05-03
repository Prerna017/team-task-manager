import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProject, getTasksByProject, createTask, updateTask, deleteTask, getUsers, addMember, removeMember } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlinePlus, HiOutlineTrash, HiOutlinePencil, HiOutlineArrowLeft,
  HiOutlineUserAdd, HiOutlineX, HiOutlineCheck, HiOutlineClock, HiOutlineExclamation
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const EMPTY_TASK = { title: '', description: '', priority: 'medium', status: 'todo', assignee: '', dueDate: '' };

function TaskCard({ task, onEdit, onDelete, onStatusChange, isAdmin, currentUser }) {
  const isOverdue = d => d && new Date(d) < new Date();
  const formatDate = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  const canDelete = isAdmin || task.createdBy?._id === currentUser?._id;

  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }} className="task-card group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-semibold text-white leading-snug flex-1">{task.title}</p>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(task)} title="Edit"
            className="p-1 rounded-lg transition-all" style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>
            <HiOutlinePencil size={12} />
          </button>
          {canDelete && (
            <button onClick={() => onDelete(task._id)} title="Delete"
              className="p-1 rounded-lg transition-all" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}>
              <HiOutlineTrash size={12} />
            </button>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs mb-3 leading-relaxed" style={{ color: 'rgba(255,255,255,0.4)' }}>
          {task.description.slice(0, 80)}{task.description.length > 80 ? '…' : ''}
        </p>
      )}

      <div className="flex items-center gap-2 flex-wrap mb-3">
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        {task.dueDate && (
          <span className="text-xs flex items-center gap-1"
            style={{ color: isOverdue(task.dueDate) && task.status !== 'done' ? '#f87171' : 'rgba(255,255,255,0.35)' }}>
            {isOverdue(task.dueDate) && task.status !== 'done' ? <HiOutlineExclamation size={11} /> : <HiOutlineClock size={11} />}
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>

      {task.assignee && (
        <div className="flex items-center gap-2 mb-3">
          <div className="avatar avatar-sm" style={{ width: 22, height: 22, fontSize: 9 }}>{task.assignee.name?.[0]}</div>
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>{task.assignee.name}</span>
        </div>
      )}

      <select className="form-select text-xs py-1.5" value={task.status}
        onChange={e => onStatusChange(task._id, e.target.value)}
        style={{ fontSize: 11, padding: '5px 28px 5px 8px' }}>
        <option value="todo">To Do</option>
        <option value="in-progress">In Progress</option>
        <option value="done">Done</option>
      </select>
    </motion.div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState(EMPTY_TASK);

  const fetchData = async () => {
    try {
      const [pRes, tRes, uRes] = await Promise.all([getProject(id), getTasksByProject(id), getUsers()]);
      setProject(pRes.data.data);
      setTasks(tRes.data.data);
      setAllUsers(uRes.data.data);
    } catch { toast.error('Failed to load project'); navigate('/projects'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, [id]);

  const openCreate = () => { setEditingTask(null); setTaskForm(EMPTY_TASK); setShowTaskModal(true); };
  const openEdit = t => {
    setEditingTask(t);
    setTaskForm({ title: t.title, description: t.description || '', priority: t.priority, status: t.status,
      assignee: t.assignee?._id || '', dueDate: t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : '' });
    setShowTaskModal(true);
  };

  const handleTaskSubmit = async e => {
    e.preventDefault();
    try {
      const payload = { ...taskForm, project: id };
      if (!payload.assignee) delete payload.assignee;
      if (!payload.dueDate) payload.dueDate = null;
      if (editingTask) { await updateTask(editingTask._id, payload); toast.success('Task updated ✓'); }
      else { await createTask(payload); toast.success('Task created! 🎯'); }
      setShowTaskModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save task'); }
  };

  const handleDelete = async taskId => {
    if (!window.confirm('Delete this task?')) return;
    try { await deleteTask(taskId); toast.success('Task deleted'); fetchData(); }
    catch { toast.error('Failed to delete task'); }
  };

  const handleStatus = async (taskId, status) => {
    try { await updateTask(taskId, { status }); fetchData(); }
    catch { toast.error('Failed to update status'); }
  };

  const handleAddMember = async userId => {
    try { await addMember(id, userId); toast.success('Member added ✓'); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to add member'); }
  };

  const handleRemoveMember = async userId => {
    try { await removeMember(id, userId); toast.success('Member removed'); fetchData(); }
    catch { toast.error('Failed to remove member'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-96">
      <div className="text-center"><div className="spinner mb-4" /><p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Loading project...</p></div>
    </div>
  );

  const todoTasks = tasks.filter(t => t.status === 'todo');
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
  const doneTasks = tasks.filter(t => t.status === 'done');
  const memberIds = project?.members?.map(m => m._id) || [];
  const nonMembers = allUsers.filter(u => !memberIds.includes(u._id) && u._id !== project?.owner?._id);
  const projectColor = project?.color || '#7c3aed';

  const columns = [
    { key: 'todo', label: 'To Do', tasks: todoTasks, color: '#60a5fa', dot: 'rgba(96,165,250,0.8)' },
    { key: 'in-progress', label: 'In Progress', tasks: inProgressTasks, color: '#fbbf24', dot: 'rgba(251,191,36,0.8)' },
    { key: 'done', label: 'Done', tasks: doneTasks, color: '#34d399', dot: 'rgba(52,211,153,0.8)' },
  ];

  return (
    <div>
      {/* Back button */}
      <motion.button initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/projects')}
        className="flex items-center gap-2 text-sm mb-6 transition-all"
        style={{ color: 'rgba(255,255,255,0.5)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        whileHover={{ x: -2, color: 'rgba(255,255,255,0.8)' }}>
        <HiOutlineArrowLeft size={16} /> Back to Projects
      </motion.button>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: projectColor + '25' }}>
            <div className="w-5 h-5 rounded-full" style={{ background: projectColor }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{project?.name}</h1>
            {project?.description && (
              <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{project.description}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => setShowMemberModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <HiOutlineUserAdd size={15} /> Members
            </motion.button>
          )}
          <motion.button id="create-task-btn" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            onClick={openCreate}
            className="btn-gradient flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm">
            <HiOutlinePlus size={16} /> <span>Add Task</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Team row */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="flex items-center gap-3 mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.3)' }}>Team</span>
        <div className="flex items-center">
          <div className="avatar avatar-sm" title={`${project?.owner?.name} (Owner)`}
            style={{ border: `2px solid ${projectColor}`, fontSize: 10 }}>
            {project?.owner?.name?.[0]?.toUpperCase()}
          </div>
          {project?.members?.map((m, i) => (
            <div key={m._id} className="avatar avatar-sm" title={m.name}
              style={{ marginLeft: -8, border: '2px solid var(--bg2)', fontSize: 10 }}>
              {m.name?.[0]?.toUpperCase()}
            </div>
          ))}
        </div>
        <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
          {(project?.members?.length || 0) + 1} members
        </span>
        {/* Progress */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {tasks.filter(t => t.status === 'done').length}/{tasks.length} complete
          </span>
          <div className="progress-track" style={{ width: 100 }}>
            <motion.div className="progress-fill" initial={{ width: 0 }}
              animate={{ width: `${tasks.length ? Math.round((doneTasks.length / tasks.length) * 100) : 0}%` }}
              transition={{ delay: 0.5, duration: 0.8 }} style={{ background: `linear-gradient(90deg, ${projectColor}aa, ${projectColor})` }} />
          </div>
        </div>
      </motion.div>

      {/* Kanban */}
      <div className="kanban-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
        {columns.map((col, ci) => (
          <motion.div key={col.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: ci * 0.08 }} className="kanban-col">
            <div className="flex items-center justify-between mb-4 pb-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: col.dot }} />
                <span className="text-sm font-bold text-white">{col.label}</span>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)' }}>
                {col.tasks.length}
              </span>
            </div>
            <AnimatePresence>
              {col.tasks.map(t => (
                <TaskCard key={t._id} task={t} onEdit={openEdit} onDelete={handleDelete}
                  onStatusChange={handleStatus} isAdmin={isAdmin} currentUser={user} />
              ))}
            </AnimatePresence>
            {col.tasks.length === 0 && (
              <div className="text-center py-8">
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>No tasks here</p>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Task Modal */}
      <AnimatePresence>
        {showTaskModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowTaskModal(false)}>
            <motion.div className="modal" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <h2 className="text-lg font-bold text-white">{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
                <button onClick={() => setShowTaskModal(false)} className="p-1.5 rounded-lg"
                  style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)' }}>
                  <HiOutlineX size={18} />
                </button>
              </div>
              <form onSubmit={handleTaskSubmit}>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="form-label">Task Title *</label>
                    <input id="task-title" className="form-input" value={taskForm.title}
                      onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                      placeholder="What needs to be done?" required />
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <textarea id="task-description" className="form-textarea" value={taskForm.description}
                      onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                      placeholder="Add more details..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Priority</label>
                      <select id="task-priority" className="form-select" value={taskForm.priority}
                        onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Status</label>
                      <select id="task-status" className="form-select" value={taskForm.status}
                        onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Assign To</label>
                    <select id="task-assignee" className="form-select" value={taskForm.assignee}
                      onChange={e => setTaskForm({ ...taskForm, assignee: e.target.value })}>
                      <option value="">Unassigned</option>
                      {allUsers.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Due Date</label>
                    <input id="task-duedate" className="form-input" type="date" value={taskForm.dueDate}
                      onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-3 p-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                  <button type="button" onClick={() => setShowTaskModal(false)}
                    className="px-5 py-2 rounded-xl text-sm font-semibold"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)', border: 'none', cursor: 'pointer' }}>
                    Cancel
                  </button>
                  <button type="submit" id="task-submit"
                    className="btn-gradient px-5 py-2 rounded-xl text-sm font-semibold">
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Members Modal */}
      <AnimatePresence>
        {showMemberModal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowMemberModal(false)}>
            <motion.div className="modal" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <h2 className="text-lg font-bold text-white">Manage Team Members</h2>
                <button onClick={() => setShowMemberModal(false)} className="p-1.5 rounded-lg"
                  style={{ color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)' }}>
                  <HiOutlineX size={18} />
                </button>
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>Current Members</p>
                <div className="space-y-2 mb-6">
                  <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div className="flex items-center gap-3">
                      <div className="avatar avatar-sm">{project?.owner?.name?.[0]}</div>
                      <div>
                        <p className="text-sm font-semibold text-white">{project?.owner?.name}</p>
                        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{project?.owner?.email}</p>
                      </div>
                    </div>
                    <span className="badge badge-owner">owner</span>
                  </div>
                  {project?.members?.map(m => (
                    <div key={m._id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <div className="flex items-center gap-3">
                        <div className="avatar avatar-sm">{m.name?.[0]}</div>
                        <div>
                          <p className="text-sm font-semibold text-white">{m.name}</p>
                          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{m.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`badge badge-${m.role}`}>{m.role}</span>
                        <button onClick={() => handleRemoveMember(m._id)}
                          className="p-1 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'none', cursor: 'pointer' }}>
                          <HiOutlineX size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {nonMembers.length > 0 && (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>Add Members</p>
                    <div className="space-y-2">
                      {nonMembers.map(u => (
                        <div key={u._id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                          <div className="flex items-center gap-3">
                            <div className="avatar avatar-sm">{u.name?.[0]}</div>
                            <div>
                              <p className="text-sm font-semibold text-white">{u.name}</p>
                              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>{u.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`badge badge-${u.role}`}>{u.role}</span>
                            <button onClick={() => handleAddMember(u._id)}
                              className="btn-gradient flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold">
                              <HiOutlinePlus size={12} /> Add
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {nonMembers.length === 0 && project?.members?.length === 0 && (
                  <p className="text-center text-sm py-4" style={{ color: 'rgba(255,255,255,0.3)' }}>All users are already members!</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
