import React from 'react';
import { useTasks } from '../context/TaskContext';
import TaskCard from './TaskCard';
import { 
  Search, 
  Plus, 
  SlidersHorizontal,
  Calendar,
  Layers,
  CheckCircle2,
  FolderOpen
} from 'lucide-react';

const TaskList = ({ onOpenTaskModal, onOpenEditTaskModal }) => {
  const {
    tasks,
    projects,
    selectedProject,
    searchQuery,
    setSearchQuery,
    filterPriority,
    setFilterPriority,
    filterCompleted,
    setFilterCompleted
  } = useTasks();

  const activeProject = projects.find(p => p.id === selectedProject);

  // 1. Filter Tasks
  const filteredTasks = tasks.filter(task => {
    // Project filter
    if (selectedProject !== 'all' && task.project !== selectedProject) return false;
    
    // Search query filter (title or description)
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(query);
      const matchDesc = task.description.toLowerCase().includes(query);
      if (!matchTitle && !matchDesc) return false;
    }

    // Priority filter
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false;

    // Completed status filter
    if (filterCompleted === 'active' && task.completed) return false;
    if (filterCompleted === 'completed' && !task.completed) return false;

    return true;
  });

  // 2. Group Tasks
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const groups = {
    overdue: { name: '已逾期 未完成 ⚠️', tasks: [], color: '#f43f5e' },
    today: { name: '今天到期 📅', tasks: [], color: '#3b82f6' },
    tomorrow: { name: '明天到期 ⏳', tasks: [], color: '#f59e0b' },
    upcoming: { name: '未來到期 🌟', tasks: [], color: '#8b5cf6' },
    noDate: { name: '無截止日期 🏷️', tasks: [], color: '#64748b' },
    completed: { name: '已完成 🎯', tasks: [], color: '#10b981' }
  };

  filteredTasks.forEach(task => {
    if (task.completed) {
      groups.completed.tasks.push(task);
    } else if (!task.dueDate) {
      groups.noDate.tasks.push(task);
    } else if (task.dueDate < todayStr) {
      groups.overdue.tasks.push(task);
    } else if (task.dueDate === todayStr) {
      groups.today.tasks.push(task);
    } else if (task.dueDate === tomorrowStr) {
      groups.tomorrow.tasks.push(task);
    } else {
      groups.upcoming.tasks.push(task);
    }
  });

  return (
    <div className="tasklist-container">
      {/* Header Info */}
      <header className="tasklist-header">
        <div className="project-title-area">
          <div className="project-color-dot" style={{ background: activeProject?.color || 'var(--color-primary)' }}></div>
          <h2>{activeProject ? activeProject.name : '所有任務'}</h2>
          <span className="task-count-text">共 {filteredTasks.length} 個項目</span>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => onOpenTaskModal()}
        >
          <Plus size={18} />
          <span>新增任務</span>
        </button>
      </header>

      {/* Search & Filter Toolbar */}
      <div className="glass-panel list-toolbar">
        <div className="search-box-wrapper">
          <Search className="search-icon" size={18} />
          <input 
            type="text" 
            placeholder="搜尋任務名稱或描述..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-options-wrapper">
          <div className="filter-group">
            <Layers size={16} className="filter-group-icon" />
            <select 
              value={filterPriority} 
              onChange={(e) => setFilterPriority(e.target.value)}
              className="select-filter"
            >
              <option value="all">所有優先權</option>
              <option value="high">高優先權 🔥</option>
              <option value="medium">中優先權 ⚡</option>
              <option value="low">低優先權 🟢</option>
            </select>
          </div>

          <div className="filter-group">
            <CheckCircle2 size={16} className="filter-group-icon" />
            <select 
              value={filterCompleted} 
              onChange={(e) => setFilterCompleted(e.target.value)}
              className="select-filter"
            >
              <option value="all">所有狀態</option>
              <option value="active">進行中 🏃</option>
              <option value="completed">已完成 🏆</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Groups Render */}
      <div className="task-groups-container">
        {filteredTasks.length > 0 ? (
          Object.entries(groups).map(([key, group]) => {
            if (group.tasks.length === 0) return null;
            return (
              <div key={key} className="task-group-section">
                <div className="group-title-bar" style={{ '--group-color': group.color }}>
                  <h3 className="group-title">{group.name}</h3>
                  <span className="group-count">{group.tasks.length}</span>
                </div>
                <div className="group-cards-grid">
                  {group.tasks.map(task => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onEdit={onOpenEditTaskModal}
                    />
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="glass-panel empty-state-panel">
            <div className="empty-icon-glow">
              <FolderOpen size={48} className="empty-icon" />
            </div>
            <h3>找不到符合篩選條件的任務</h3>
            <p>試著清除搜尋關鍵字、更換篩選狀態，或者點擊右上角按鈕建立一個新任務！</p>
            <button 
              className="btn btn-secondary"
              onClick={() => {
                setSearchQuery('');
                setFilterPriority('all');
                setFilterCompleted('all');
              }}
            >
              重設篩選條件
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;
