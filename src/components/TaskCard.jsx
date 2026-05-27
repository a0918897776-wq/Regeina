import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  Edit3, 
  Trash2, 
  Check, 
  ListTodo 
} from 'lucide-react';

const TaskCard = ({ task, onEdit }) => {
  const { 
    projects, 
    toggleTaskComplete, 
    toggleSubtaskComplete, 
    deleteTask 
  } = useTasks();
  const [isExpanded, setIsExpanded] = useState(false);

  const project = projects.find(p => p.id === task.project);

  // Subtask progress calculations
  const totalSubtasks = task.subtasks ? task.subtasks.length : 0;
  const completedSubtasks = task.subtasks ? task.subtasks.filter(s => s.completed).length : 0;
  const subtaskPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Date styling and overdue check
  const isOverdue = () => {
    if (task.completed || !task.dueDate) return false;
    const today = new Date().toISOString().split('T')[0];
    return task.dueDate < today;
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`確定要刪除「${task.title}」任務嗎？`)) {
      deleteTask(task.id);
    }
  };

  return (
    <div 
      className={`glass-panel task-card ${task.completed ? 'completed' : ''} ${isOverdue() ? 'overdue-card' : ''}`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="task-card-main">
        {/* Left Side: Check Circle */}
        <button 
          className={`task-check-btn ${task.completed ? 'checked' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleTaskComplete(task.id);
          }}
          title={task.completed ? "標示為未完成" : "標示為已完成"}
        >
          <div className="check-ring">
            <Check size={14} className="check-icon" />
          </div>
        </button>

        {/* Content Area */}
        <div className="task-card-content">
          <div className="task-card-meta">
            {project && (
              <span 
                className="task-project-badge" 
                style={{ 
                  background: `${project.color}15`, 
                  color: project.color,
                  borderColor: `${project.color}30`
                }}
              >
                {project.name}
              </span>
            )}
            <span className={`badge badge-${task.priority}`}>
              {task.priority === 'high' ? '高優先' : task.priority === 'medium' ? '中優先' : '低優先'}
            </span>
          </div>

          <h4 className="task-card-title">{task.title}</h4>
          
          {task.description && !isExpanded && (
            <p className="task-card-desc-preview">{task.description}</p>
          )}

          {/* Mini info row */}
          <div className="task-card-info-row">
            {task.dueDate && (
              <div className={`task-date-info ${isOverdue() ? 'overdue-text' : ''}`}>
                <Calendar size={13} />
                <span>{task.dueDate}</span>
              </div>
            )}

            {totalSubtasks > 0 && (
              <div className="task-subtask-summary">
                <ListTodo size={13} />
                <span>{completedSubtasks}/{totalSubtasks} 子任務 ({subtaskPercent}%)</span>
              </div>
            )}
          </div>

          {/* Subtask progress bar */}
          {totalSubtasks > 0 && (
            <div className="task-progress-track">
              <div 
                className="task-progress-bar" 
                style={{ 
                  width: `${subtaskPercent}%`,
                  background: task.completed 
                    ? 'var(--accent-low)' 
                    : `linear-gradient(90deg, var(--color-primary), var(--color-secondary))`
                }}
              ></div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="task-card-actions" onClick={(e) => e.stopPropagation()}>
          <button 
            className="action-icon-btn edit-btn" 
            onClick={() => onEdit(task)}
            title="編輯任務"
          >
            <Edit3 size={15} />
          </button>
          <button 
            className="action-icon-btn delete-btn" 
            onClick={handleDelete}
            title="刪除任務"
          >
            <Trash2 size={15} />
          </button>
          <button 
            className={`action-icon-btn toggle-btn ${isExpanded ? 'active' : ''}`}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Expanded Subtasks & Description Detail */}
      {isExpanded && (
        <div className="task-card-expanded" onClick={(e) => e.stopPropagation()}>
          {task.description && (
            <div className="expanded-description">
              <h5>任務說明</h5>
              <p>{task.description}</p>
            </div>
          )}

          {totalSubtasks > 0 && (
            <div className="expanded-subtasks">
              <h5>子任務清單</h5>
              <div className="subtasks-list">
                {task.subtasks.map(sub => (
                  <label 
                    key={sub.id} 
                    className={`subtask-item ${sub.completed ? 'sub-completed' : ''}`}
                  >
                    <input 
                      type="checkbox" 
                      checked={sub.completed}
                      onChange={() => toggleSubtaskComplete(task.id, sub.id)}
                      className="subtask-checkbox"
                    />
                    <span className="subtask-label-text">{sub.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskCard;
