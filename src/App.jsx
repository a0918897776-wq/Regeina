import React, { useState } from 'react';
import { TaskProvider, useTasks } from './context/TaskContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import CalendarView from './components/CalendarView';
import TaskModal from './components/TaskModal';
import ProjectModal from './components/ProjectModal';

function AppContent() {
  const { activeTab } = useTasks();
  
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  // Handlers
  const handleOpenAddTask = (prefilledDate = null) => {
    if (prefilledDate && typeof prefilledDate === 'string') {
      setTaskToEdit({ dueDate: prefilledDate });
    } else {
      setTaskToEdit(null);
    }
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false);
    setTaskToEdit(null);
  };

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar onOpenProjectModal={() => setIsProjectModalOpen(true)} />

      {/* Main View Router */}
      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        
        {activeTab === 'tasks' && (
          <TaskList 
            onOpenTaskModal={handleOpenAddTask} 
            onOpenEditTaskModal={handleOpenEditTask} 
          />
        )}
        
        {activeTab === 'calendar' && (
          <CalendarView 
            onAddTask={handleOpenAddTask} 
            onEditTask={handleOpenEditTask} 
          />
        )}
      </main>

      {/* Modals & Dialogs */}
      <TaskModal 
        isOpen={isTaskModalOpen} 
        onClose={handleCloseTaskModal} 
        taskToEdit={taskToEdit} 
      />

      <ProjectModal 
        isOpen={isProjectModalOpen} 
        onClose={() => setIsProjectModalOpen(false)} 
      />
    </div>
  );
}

function App() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}

export default App;
