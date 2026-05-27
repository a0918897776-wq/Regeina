import React, { createContext, useContext, useState, useEffect } from 'react';

const TaskContext = createContext();

const DEFAULT_PROJECTS = [
  { id: 'p1', name: '工作 💼', color: '#8b5cf6', icon: 'Briefcase' },
  { id: 'p2', name: '個人 🏠', color: '#3b82f6', icon: 'Home' },
  { id: 'p3', name: '學習 🎓', color: '#f59e0b', icon: 'BookOpen' },
  { id: 'p4', name: '健康 🎯', color: '#10b981', icon: 'Target' }
];

const DEFAULT_TASKS = [
  {
    id: 't1',
    title: '設計個人任務管理系統 UI/UX 🎨',
    description: '使用精緻的毛玻璃風格、發光邊框與平滑漸層設計出頂級質感的個人工作台。',
    project: 'p1',
    priority: 'high',
    dueDate: new Date().toISOString().split('T')[0], // Today
    completed: false,
    subtasks: [
      { id: 's1', title: '規劃配色與設計系統', completed: true },
      { id: 's2', title: '繪製主頁儀表板與行事曆原型', completed: false },
      { id: 's3', title: '加入霓虹光暈與微互動特效', completed: false }
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString() // Yesterday
  },
  {
    id: 't2',
    title: '每週健康有氧運動 🏃‍♂️',
    description: '維持身心健康，到公園慢跑 5 公里，並進行 15 分鐘的核心伸展訓練。',
    project: 'p4',
    priority: 'medium',
    dueDate: new Date().toISOString().split('T')[0], // Today
    completed: true,
    subtasks: [],
    createdAt: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 't3',
    title: '閱讀《極度專注力》第三章 📚',
    description: '撰寫閱讀筆記，思考如何將「超專注模式」應用於日常程式開發工作中。',
    project: 'p3',
    priority: 'low',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    completed: false,
    subtasks: [
      { id: 's4', title: '閱讀完畢第 3 章並劃線標記', completed: false },
      { id: 's5', title: '整理 3 個核心行動清單', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 't4',
    title: '整理房間與書桌雜物 🧹',
    description: '保持工作環境乾淨整潔，將不必要的物品收納妥當，提昇專注力。',
    project: 'p2',
    priority: 'low',
    dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], // In 2 days
    completed: false,
    subtasks: [],
    createdAt: new Date().toISOString()
  }
];

export const TaskProvider = ({ children }) => {
  // Load initial data from localStorage or use defaults
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('premium_tasks');
    return savedTasks ? JSON.parse(savedTasks) : DEFAULT_TASKS;
  });

  const [projects, setProjects] = useState(() => {
    const savedProjects = localStorage.getItem('premium_projects');
    return savedProjects ? JSON.parse(savedProjects) : DEFAULT_PROJECTS;
  });

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'tasks', 'calendar'
  const [selectedProject, setSelectedProject] = useState('all'); // 'all', or projectId
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('all'); // 'all', 'high', 'medium', 'low'
  const [filterCompleted, setFilterCompleted] = useState('all'); // 'all', 'active', 'completed'

  // Save to localStorage whenever tasks or projects change
  useEffect(() => {
    localStorage.setItem('premium_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('premium_projects', JSON.stringify(projects));
  }, [projects]);

  // Tasks CRUD operations
  const addTask = (taskData) => {
    const newTask = {
      id: `task_${Date.now()}`,
      title: taskData.title || '無標題任務',
      description: taskData.description || '',
      project: taskData.project || 'p1',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
      completed: false,
      subtasks: taskData.subtasks || [],
      createdAt: new Date().toISOString()
    };
    setTasks(prevTasks => [newTask, ...prevTasks]);
    return newTask;
  };

  const updateTask = (updatedTask) => {
    setTasks(prevTasks => 
      prevTasks.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask } : t)
    );
  };

  const deleteTask = (taskId) => {
    setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
  };

  const toggleTaskComplete = (taskId) => {
    setTasks(prevTasks =>
      prevTasks.map(t => {
        if (t.id === taskId) {
          const completed = !t.completed;
          // When completing a main task, optionally auto-complete all subtasks
          const subtasks = t.subtasks.map(s => ({ ...s, completed }));
          return { ...t, completed, subtasks };
        }
        return t;
      })
    );
  };

  const toggleSubtaskComplete = (taskId, subtaskId) => {
    setTasks(prevTasks =>
      prevTasks.map(t => {
        if (t.id === taskId) {
          const subtasks = t.subtasks.map(s => 
            s.id === subtaskId ? { ...s, completed: !s.completed } : s
          );
          // If all subtasks are complete, does it auto-complete the main task?
          // We can let user manually complete main, but auto-calculate completion percentage.
          const allCompleted = subtasks.length > 0 && subtasks.every(s => s.completed);
          return { 
            ...t, 
            subtasks,
            // Optionally auto-complete main task if all subtasks completed (if active)
            completed: allCompleted ? true : t.completed
          };
        }
        return t;
      })
    );
  };

  // Projects CRUD operations
  const addProject = (projectData) => {
    const newProject = {
      id: `project_${Date.now()}`,
      name: projectData.name,
      color: projectData.color || '#8b5cf6',
      icon: projectData.icon || 'Folder'
    };
    setProjects(prevProjects => [...prevProjects, newProject]);
    return newProject;
  };

  const deleteProject = (projectId) => {
    setProjects(prevProjects => prevProjects.filter(p => p.id !== projectId));
    // Re-assign tasks in deleted project to the first project or keep them but update project field
    // Better to keep tasks but set them to standard default project
    setTasks(prevTasks => 
      prevTasks.map(t => t.project === projectId ? { ...t, project: DEFAULT_PROJECTS[0].id } : t)
    );
    if (selectedProject === projectId) {
      setSelectedProject('all');
    }
  };

  const updateProject = (updatedProject) => {
    setProjects(prevProjects =>
      prevProjects.map(p => p.id === updatedProject.id ? { ...p, ...updatedProject } : p)
    );
  };

  // Backup and Restore
  const exportData = () => {
    const dataStr = JSON.stringify({ tasks, projects });
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `premium_tasks_backup_${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (jsonData) => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.tasks && Array.isArray(parsed.tasks)) {
        setTasks(parsed.tasks);
      }
      if (parsed.projects && Array.isArray(parsed.projects)) {
        setProjects(parsed.projects);
      }
      return { success: true };
    } catch (error) {
      console.error(error);
      return { success: false, error: '無效的備份檔案格式' };
    }
  };

  return (
    <TaskContext.Provider value={{
      tasks,
      projects,
      activeTab,
      setActiveTab,
      selectedProject,
      setSelectedProject,
      searchQuery,
      setSearchQuery,
      filterPriority,
      setFilterPriority,
      filterCompleted,
      setFilterCompleted,
      addTask,
      updateTask,
      deleteTask,
      toggleTaskComplete,
      toggleSubtaskComplete,
      addProject,
      deleteProject,
      updateProject,
      exportData,
      importData
    }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
