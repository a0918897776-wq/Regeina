import React from 'react';
import { useTasks } from '../context/TaskContext';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  Plus, 
  Folder, 
  Download, 
  Upload,
  BookOpen,
  Briefcase,
  Home,
  Target
} from 'lucide-react';

const Sidebar = ({ onOpenProjectModal }) => {
  const {
    projects,
    activeTab,
    setActiveTab,
    selectedProject,
    setSelectedProject,
    tasks,
    exportData,
    importData
  } = useTasks();

  // Get project icons mapping
  const getProjectIcon = (iconName) => {
    switch (iconName) {
      case 'Briefcase': return <Briefcase size={18} />;
      case 'Home': return <Home size={18} />;
      case 'BookOpen': return <BookOpen size={18} />;
      case 'Target': return <Target size={18} />;
      default: return <Folder size={18} />;
    }
  };

  // Calculate incomplete task counts per project
  const getIncompleteCount = (projectId) => {
    return tasks.filter(t => t.project === projectId && !t.completed).length;
  };

  const totalIncomplete = tasks.filter(t => !t.completed).length;

  const handleFileUpload = (e) => {
    const fileReader = new FileReader();
    fileReader.readAsText(e.target.files[0], "UTF-8");
    fileReader.onload = e => {
      const result = importData(e.target.result);
      if (result.success) {
        alert('資料備份匯入成功！');
      } else {
        alert('匯入失敗：' + result.error);
      }
    };
  };

  return (
    <aside className="sidebar-container glass-panel">
      {/* Brand Header */}
      <div className="sidebar-brand">
        <div className="brand-logo">
          <div className="logo-glow"></div>
          <span>💎</span>
        </div>
        <div className="brand-text">
          <h1>FlowTask</h1>
          <p>個人高級工作台</p>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="sidebar-section">
        <h3 className="section-title">主要檢視</h3>
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>儀表板數據</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('tasks');
              setSelectedProject('all');
            }}
          >
            <CheckSquare size={20} />
            <span>任務看板</span>
            {totalIncomplete > 0 && (
              <span className="count-badge">{totalIncomplete}</span>
            )}
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'calendar' ? 'active' : ''}`}
            onClick={() => setActiveTab('calendar')}
          >
            <Calendar size={20} />
            <span>行事曆視圖</span>
          </button>
        </nav>
      </div>

      {/* Projects / Categories Section */}
      <div className="sidebar-section projects-section">
        <div className="section-header">
          <h3 className="section-title">專案分類</h3>
          <button 
            className="btn-add-project" 
            onClick={onOpenProjectModal}
            title="新增專案"
          >
            <Plus size={16} />
          </button>
        </div>
        
        <div className="projects-list">
          <button 
            className={`project-item ${selectedProject === 'all' && activeTab === 'tasks' ? 'selected' : ''}`}
            onClick={() => {
              setActiveTab('tasks');
              setSelectedProject('all');
            }}
          >
            <div className="project-color-dot" style={{ background: 'var(--color-primary)' }}></div>
            <span className="project-name">所有專案</span>
            {totalIncomplete > 0 && (
              <span className="project-count">{totalIncomplete}</span>
            )}
          </button>

          {projects.map(project => {
            const count = getIncompleteCount(project.id);
            return (
              <button 
                key={project.id}
                className={`project-item ${selectedProject === project.id && activeTab === 'tasks' ? 'selected' : ''}`}
                onClick={() => {
                  setActiveTab('tasks');
                  setSelectedProject(project.id);
                }}
              >
                <div 
                  className="project-icon-wrapper" 
                  style={{ color: project.color }}
                >
                  {getProjectIcon(project.icon)}
                </div>
                <span className="project-name">{project.name}</span>
                {count > 0 && (
                  <span className="project-count" style={{ background: `${project.color}20`, color: project.color }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer / System Tools */}
      <div className="sidebar-footer">
        <button className="btn-footer-tool" onClick={exportData} title="匯出備份">
          <Download size={18} />
          <span>備份資料</span>
        </button>
        
        <label className="btn-footer-tool file-input-label" title="匯入備份">
          <Upload size={18} />
          <span>還原資料</span>
          <input 
            type="file" 
            accept=".json" 
            onChange={handleFileUpload} 
            style={{ display: 'none' }} 
          />
        </label>

        <div className="version-info">
          <span>Premium Edition v1.0</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
