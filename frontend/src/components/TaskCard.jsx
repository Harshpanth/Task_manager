import React from 'react';
import { Calendar, User, Tag } from 'lucide-react';

const priorityColors = {
  LOW: 'bg-green-100 text-green-800',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-red-100 text-red-800'
};

const statusColors = {
  TODO: 'bg-gray-100 text-gray-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  DONE: 'bg-indigo-100 text-indigo-800'
};

const TaskCard = ({ task, isAdmin, isAssignee, onStatusChange, onDelete }) => {
  const canEditStatus = isAdmin || isAssignee;

  return (
    <div className="card p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-medium text-gray-900 truncate">{task.title}</h3>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      
      {task.description && (
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-col space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-500">
          <Calendar className="mr-1.5 h-4 w-4 flex-shrink-0 text-gray-400" />
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <User className="mr-1.5 h-4 w-4 flex-shrink-0 text-gray-400" />
          {task.assignee ? task.assignee.name : 'Unassigned'}
        </div>
      </div>

      <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center">
          {canEditStatus ? (
            <select
              value={task.status}
              onChange={(e) => onStatusChange(task.id, e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-1 text-sm border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>
          ) : (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[task.status]}`}>
              {task.status.replace('_', ' ')}
            </span>
          )}
        </div>
        
        {isAdmin && (
          <button
            onClick={() => onDelete(task.id)}
            className="text-red-600 hover:text-red-900 text-sm font-medium"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
