import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import { Plus, UserPlus, Users, Trash2 } from 'lucide-react';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');

  // Add Member form
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberError, setMemberError] = useState('');

  const fetchProjectData = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/api/projects/${id}`),
        api.get(`/api/tasks?projectId=${id}`)
      ]);
      setProject(projectRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [id]);

  const isAdmin = project?.adminId === user?.id;

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');
    try {
      await api.post(`/api/projects/${id}/members`, { email: newMemberEmail });
      setNewMemberEmail('');
      setShowAddMember(false);
      fetchProjectData();
    } catch (err) {
      setMemberError(err.response?.data?.error || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        await api.delete(`/api/projects/${id}/members/${userId}`);
        fetchProjectData();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to remove member');
      }
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/api/tasks/${taskId}`, { status: newStatus });
      fetchProjectData();
    } catch (err) {
      console.error(err);
      alert('Failed to update task status');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/api/tasks/${taskId}`);
        fetchProjectData();
      } catch (err) {
        console.error(err);
        alert('Failed to delete task');
      }
    }
  };

  const handleDeleteProject = async () => {
    if (window.confirm('Are you sure you want to permanently delete this project? All tasks will be lost.')) {
      try {
        await api.delete(`/api/projects/${id}`);
        navigate('/projects');
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.error || 'Failed to delete project');
      }
    }
  };

  if (loading) return <div className="p-8">Loading project details...</div>;
  if (!project) return <div className="p-8">Project not found</div>;

  const filteredTasks = tasks.filter(task => {
    if (statusFilter !== 'ALL' && task.status !== statusFilter) return false;
    if (assigneeFilter !== 'ALL' && task.assignedTo !== parseInt(assigneeFilter, 10)) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.title}</h1>
            <p className="text-gray-500 max-w-3xl">{project.description}</p>
          </div>
          <div className="mt-4 md:mt-0 flex space-x-3">
            {isAdmin && (
              <button
                onClick={handleDeleteProject}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Project
              </button>
            )}
            {isAdmin && (
              <Link to={`/projects/${id}/tasks/new`} className="btn-primary inline-flex items-center">
                <Plus className="w-4 h-4 mr-2" />
                Create Task
              </Link>
            )}
          </div>
        </div>

        {/* Team Members Section */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Users className="w-5 h-5 mr-2 text-gray-400" />
              Team Members
            </h2>
            {isAdmin && !showAddMember && (
              <button
                onClick={() => setShowAddMember(true)}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center"
              >
                <UserPlus className="w-4 h-4 mr-1" />
                Add Member
              </button>
            )}
          </div>

          {showAddMember && isAdmin && (
            <div className="mb-4 bg-gray-50 p-4 rounded-md border border-gray-200">
              <form onSubmit={handleAddMember} className="flex items-end space-x-3">
                <div className="flex-1 max-w-sm">
                  <label className="block text-sm font-medium text-gray-700 mb-1">User Email</label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary">Add</button>
                <button
                  type="button"
                  onClick={() => setShowAddMember(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </form>
              {memberError && <p className="text-red-500 text-sm mt-2">{memberError}</p>}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {project.members.map(member => (
              <div key={member.user.id} className="inline-flex items-center bg-gray-100 rounded-full px-3 py-1">
                <span className="text-sm font-medium text-gray-800 mr-2">
                  {member.user.name}
                  {member.role === 'ADMIN' && <span className="ml-1 text-xs text-indigo-600 bg-indigo-100 px-1.5 rounded-full">Admin</span>}
                </span>
                {isAdmin && member.user.id !== user.id && (
                  <button
                    onClick={() => handleRemoveMember(member.user.id)}
                    className="text-gray-400 hover:text-red-500 focus:outline-none"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasks Section */}
      <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
        <h2 className="text-xl font-bold text-gray-900">Tasks</h2>
        <div className="flex space-x-4">
          <select
            className="input-field py-1.5 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
          <select
            className="input-field py-1.5 text-sm"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
          >
            <option value="ALL">All Assignees</option>
            {project.members.map(m => (
              <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500">No tasks found matching your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              isAdmin={isAdmin}
              isAssignee={task.assignedTo === user.id}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
