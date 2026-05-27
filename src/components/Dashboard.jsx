import React from 'react';
import { useTasks } from '../context/TaskContext';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Calendar, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

const Dashboard = () => {
  const { tasks, projects, setActiveTab, setSelectedProject } = useTasks();

  // Statistics calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const incompleteTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Overdue calculations
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasks = tasks.filter(t => {
    return !t.completed && t.dueDate && t.dueDate < todayStr;
  }).length;

  // Today's tasks count
  const todayTasks = tasks.filter(t => t.dueDate === todayStr);
  const todayPending = todayTasks.filter(t => !t.completed);

  // Group task counts by project
  const getProjectStats = () => {
    return projects.map(p => {
      const projTasks = tasks.filter(t => t.project === p.id);
      const total = projTasks.length;
      const completed = projTasks.filter(t => t.completed).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        ...p,
        total,
        completed,
        percent
      };
    });
  };

  const projectStats = getProjectStats();

  // Next 3 upcoming pending tasks
  const upcomingTasks = tasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    })
    .slice(0, 3);

  // Dynamic greetings based on local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 5) return '晚安，深夜了';
    if (hour < 11) return '早安，祝您有美好的一天';
    if (hour < 14) return '午安，該休息充電一下囉';
    if (hour < 18) return '下午好，繼續保持專注';
    return '晚安，回顧一下今天的收穫吧';
  };

  // SVG Circle Calculations
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  return (
    <div className="dashboard-container">
      {/* Welcome Header */}
      <header className="dashboard-header">
        <div>
          <div className="greeting-wrapper">
            <Sparkles className="sparkle-icon" size={18} />
            <span>{getGreeting()}</span>
          </div>
          <h2>您的個人效率核心</h2>
        </div>
        <div className="header-date">
          <Calendar size={18} />
          <span>{new Date().toLocaleDateString('zh-TW', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </header>

      {/* Main Stats Grid */}
      <div className="stats-cards-grid">
        <div className="glass-panel stats-card">
          <div className="stats-card-header">
            <span className="card-label">總體任務</span>
            <div className="card-icon-wrapper purple-glow">
              <Sparkles size={20} />
            </div>
          </div>
          <div className="stats-card-value">{totalTasks}</div>
          <div className="stats-card-sub">已規劃之任務總量</div>
        </div>

        <div className="glass-panel stats-card">
          <div className="stats-card-header">
            <span className="card-label">已完成任務</span>
            <div className="card-icon-wrapper green-glow">
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="stats-card-value">{completedTasks}</div>
          <div className="stats-card-sub">成就感不斷累積中</div>
        </div>

        <div className="glass-panel stats-card">
          <div className="stats-card-header">
            <span className="card-label">待處理任務</span>
            <div className="card-icon-wrapper cyan-glow">
              <Clock size={20} />
            </div>
          </div>
          <div className="stats-card-value">{incompleteTasks}</div>
          <div className="stats-card-sub">今日剩餘 {todayPending.length} 個待辦</div>
        </div>

        <div className="glass-panel stats-card overdue">
          <div className="stats-card-header">
            <span className="card-label">已逾期任務</span>
            <div className="card-icon-wrapper red-glow">
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="stats-card-value">{overdueTasks}</div>
          <div className="stats-card-sub">{overdueTasks > 0 ? '需要優先抽空處理' : '維持得非常好！'}</div>
        </div>
      </div>

      {/* Middle Analytics Section */}
      <div className="analytics-section">
        {/* Progress Ring Card */}
        <div className="glass-panel progress-ring-card">
          <h3>今日進度達成率</h3>
          <div className="ring-chart-container">
            <svg width="150" height="150" className="progress-ring">
              <defs>
                <linearGradient id="gradient-progress" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--color-primary)" />
                  <stop offset="100%" stopColor="var(--color-secondary)" />
                </linearGradient>
                <filter id="neon-glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <circle
                className="progress-ring-bg"
                stroke="rgba(255, 255, 255, 0.03)"
                strokeWidth={strokeWidth}
                fill="transparent"
                r={radius}
                cx="75"
                cy="75"
              />
              <circle
                className="progress-ring-circle"
                stroke="url(#gradient-progress)"
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                style={{ strokeDashoffset }}
                strokeLinecap="round"
                fill="transparent"
                r={radius}
                cx="75"
                cy="75"
                filter="url(#neon-glow)"
              />
            </svg>
            <div className="ring-chart-text">
              <span className="percentage">{completionRate}%</span>
              <span className="label">已完成</span>
            </div>
          </div>
          <p className="ring-card-desc">
            {completionRate === 100 
              ? '🎉 完美！您已完成所有排定任務！' 
              : completionRate >= 70 
              ? '👍 太棒了！今天效率極高，繼續維持！' 
              : completionRate >= 40 
              ? '💪 已完成將近一半，加油！' 
              : totalTasks === 0 
              ? '📭 目前無排定任務，來新增一個吧！'
              : '🌱 萬事起頭難，點個任務開始前進吧！'}
          </p>
        </div>

        {/* Project Statistics Breakdown */}
        <div className="glass-panel project-distribution-card">
          <h3>專案進度佔比</h3>
          <div className="project-stats-list">
            {projectStats.map(proj => (
              <div 
                key={proj.id} 
                className="proj-stat-item"
                onClick={() => {
                  setActiveTab('tasks');
                  setSelectedProject(proj.id);
                }}
              >
                <div className="proj-stat-info">
                  <span className="proj-stat-name">{proj.name}</span>
                  <span className="proj-stat-numbers">{proj.completed} / {proj.total} 任務</span>
                </div>
                <div className="proj-progress-track">
                  <div 
                    className="proj-progress-bar" 
                    style={{ 
                      width: `${proj.percent}%`,
                      background: `linear-gradient(90deg, ${proj.color}, #06b6d4)`,
                      boxShadow: `0 0 8px ${proj.color}40`
                    }}
                  ></div>
                </div>
                <div className="proj-stat-percent" style={{ color: proj.color }}>{proj.percent}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="dashboard-bottom-grid">
        {/* Next Tasks */}
        <div className="glass-panel upcoming-tasks-card">
          <div className="card-title-bar">
            <h3>接下來的任務</h3>
            <button 
              className="btn-text-action"
              onClick={() => {
                setActiveTab('tasks');
                setSelectedProject('all');
              }}
            >
              <span>查看全部</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="upcoming-tasks-list">
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map(task => {
                const project = projects.find(p => p.id === task.project);
                return (
                  <div key={task.id} className="upcoming-task-item">
                    <div className="upcoming-item-left">
                      <div 
                        className="upcoming-project-indicator" 
                        style={{ background: project?.color || 'var(--color-primary)' }}
                      ></div>
                      <div className="upcoming-item-details">
                        <h4>{task.title}</h4>
                        <p>{project?.name || '未分類'}</p>
                      </div>
                    </div>
                    <div className="upcoming-item-right">
                      <span className={`badge badge-${task.priority}`}>
                        {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                      </span>
                      {task.dueDate && (
                        <span className="upcoming-due-date">
                          {task.dueDate === todayStr ? '今天' : task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-dashboard-list">
                <span>🍀 目前沒有任何待辦任務囉！</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
