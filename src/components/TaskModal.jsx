import React, { useState, useEffect } from 'react';
import { useTasks } from '../context/TaskContext';
import { X, Plus, Trash2 } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, taskToEdit }) => {
  const { projects, addTask, updateTask } = useTasks();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [project, setProject] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Reset or fill form when modal opens / taskToEdit changes
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setProject(taskToEdit.project);
      setPriority(taskToEdit.priority);
      setDueDate(taskToEdit.dueDate || '');
      setSubtasks(taskToEdit.subtasks || []);
    } else {
      setTitle('');
      setDescription('');
      setProject(projects.length > 0 ? projects[0].id : '');
      setPriority('medium');
      setDueDate(new Date().toISOString().split('T')[0]); // Default to today
      setSubtasks([]);
    }
    setNewSubtaskTitle('');
  }, [taskToEdit, isOpen, projects]);

  if (!isOpen) return null;

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    const newSub = {
      id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      title: newSubtaskTitle.trim(),
      completed: false
    };
    setSubtasks([...subtasks, newSub]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (subId) => {
    setSubtasks(subtasks.filter(s => s.id !== subId));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('請填寫任務名稱！');
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      project,
      priority,
      dueDate: dueDate || null,
      subtasks
    };

    if (taskToEdit) {
      updateTask({
        ...taskToEdit,
        ...taskData
      });
    } else {
      addTask(taskData);
    }

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <header className="modal-header">
          <h3>{taskToEdit ? '編輯任務 ✍️' : '建立新任務 ✨'}</h3>
          <button className="btn-close" onClick={onClose}>
            <X size={20} />
          </button>
        </header>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="task-title">任務名稱 *</label>
            <input 
              type="text" 
              id="task-title"
              placeholder="例如：整理產品設計規範、去超市買菜..." 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-desc">詳細說明</label>
            <textarea 
              id="task-desc"
              placeholder="在此輸入此任務的具體內容、步驟或相關備忘資訊..." 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field textarea-field"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label htmlFor="task-project">所屬專案</label>
              <select 
                id="task-project"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="input-field select-field"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group flex-1">
              <label htmlFor="task-date">截止日期</label>
              <input 
                type="date" 
                id="task-date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input-field date-field"
              />
            </div>
          </div>

          {/* Priority selector button group */}
          <div className="form-group">
            <label>優先權</label>
            <div className="priority-btn-group">
              {['low', 'medium', 'high'].map(p => (
                <button
                  key={p}
                  type="button"
                  className={`priority-select-btn select-${p} ${priority === p ? 'active' : ''}`}
                  onClick={() => setPriority(p)}
                >
                  <span className="priority-dot"></span>
                  <span>{p === 'high' ? '高優先 🔥' : p === 'medium' ? '中優先 ⚡' : '低優先 🟢'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subtask system */}
          <div className="form-group subtasks-form-section">
            <label>子任務清單</label>
            <div className="subtask-input-wrapper">
              <input 
                type="text" 
                placeholder="新增子任務步驟..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                className="input-field subtask-input"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask(e);
                  }
                }}
              />
              <button 
                type="button" 
                onClick={handleAddSubtask}
                className="btn btn-secondary btn-add-sub"
              >
                <Plus size={16} />
                <span>新增</span>
              </button>
            </div>

            {subtasks.length > 0 && (
              <div className="form-subtasks-list">
                {subtasks.map((sub, index) => (
                  <div key={sub.id} className="form-subtask-item">
                    <span className="subtask-num">{index + 1}.</span>
                    <span className="subtask-text">{sub.title}</span>
                    <button 
                      type="button" 
                      onClick={() => handleRemoveSubtask(sub.id)}
                      className="btn-remove-sub"
                      title="刪除子任務"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <footer className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              {taskToEdit ? '確認儲存' : '建立任務'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
