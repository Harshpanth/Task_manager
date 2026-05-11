import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { AlertCircle, CheckCircle2, Circle, Clock } from 'lucide-react';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchDashboardStats(selectedProjectId);
    } else {
      setStats(null);
    }
  }, [selectedProjectId]);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/api/projects');
      setProjects(response.data);
      if (response.data.length > 0) {
        setSelectedProjectId(response.data[0].id.toString());
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error('Failed to fetch projects', err);
      setLoading(false);
    }
  };

  const fetchDashboardStats = async (projectId) => {
    try {
      setLoading(true);
      const response = await api.get(`/api/dashboard/${projectId}`);
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4 md:mb-0">Dashboard Overview</h1>
        
        {projects.length > 0 && (
          <div className="w-full md:w-64">
            <select
              className="input-field"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">You are not part of any projects yet.</p>
          <Link to="/projects" className="btn-primary">Go to Projects</Link>
        </div>
      ) : stats ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-indigo-100 text-indigo-600 mr-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalTasks}</p>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-gray-100 text-gray-600 mr-4">
                <Circle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">To Do</p>
                <p className="text-2xl font-bold text-gray-900">{stats.byStatus.TODO}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">{stats.byStatus.IN_PROGRESS}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Done</p>
                <p className="text-2xl font-bold text-gray-900">{stats.byStatus.DONE}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Tasks by User</h2>
              {stats.byUser.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {stats.byUser.map((user, idx) => (
                    <li key={idx} className="py-3 flex justify-between items-center">
                      <span className="text-gray-600">{user.userName}</span>
                      <span className="font-semibold">{user.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No tasks assigned.</p>
              )}
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                <h2 className="text-lg font-medium text-gray-900">Overdue Tasks</h2>
              </div>
              {stats.overdueTasks.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                  {stats.overdueTasks.map((task) => (
                    <li key={task.id} className="py-3">
                      <p className="text-sm font-medium text-gray-900">{task.title}</p>
                      <p className="text-xs text-red-500">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-sm">No overdue tasks!</p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Dashboard;
