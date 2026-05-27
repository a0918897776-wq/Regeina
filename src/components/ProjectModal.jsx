import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { X, Briefcase, Home, BookOpen, Target, Folder } from 'lucide-react';

const PRESET_COLORS = [
  '#8b5cf6', // Violet
  '#3b82f6', // Blue
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
  '#ec4899', // Pink
  '#f97316'  // Orange
];

const PRESET_ICONS = [
  { name: 'Folder', component: <Folder size={18} />, label: '預設資料夾' },
  { name: 'Briefcase', component: <Briefcase size={18} />, label: '工作' },
  { name: 'Home', component: <Home size={18} />, label: '生活家庭' },
  { name: 'BookOpen', component: <BookOpen size={18} />, label: '學習閱讀' },
  { name: 'Target', component: <Target size={18} />, label: '健康目標' }
];

const ProjectModal = ({ isOpen, onClose }) => {
  const { addProject } = useTasks();

  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState('Folder');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('請輸入專案名稱！');
      return;
    }

    addProject({
      name: name.trim(),
      color: selectedColor,
      icon: selectedIcon
    });

    // Reset and close
    setName('');
    setSelectedColor(PRESET_COLORS[0]);
    setSelectedIcon('Folder');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <header className="modal-header">
          <h3>新增專案分類 📁</h3>
          <button className="btn-close" onClick={onClose}>
            <X size={20} />
          </button>
        </header>

        {/* Form */}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="proj-name">專案名稱 *</label>
            <input 
              type="text" 
              id="proj-name"
              placeholder="例如：自我提升 🚀、旅行計畫 ✈️..." 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
              autoFocus
            />
          </div>

          {/* Color Selection */}
          <div className="form-group">
            <label>主題色彩</label>
            <div className="color-grid">
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  className={`color-dot-btn ${selectedColor === color ? 'selected' : ''}`}
                  style={{ '--btn-color': color }}
                  onClick={() => setSelectedColor(color)}
                  title={color}
                >
                  <span className="dot-inner"></span>
                </button>
              ))}
            </div>
          </div>

          {/* Icon Selection */}
          <div className="form-group">
            <label>專案圖標</label>
            <div className="icon-selector-grid">
              {PRESET_ICONS.map(icon => (
                <button
                  key={icon.name}
                  type="button"
                  className={`icon-select-btn ${selectedIcon === icon.name ? 'active' : ''}`}
                  style={{ '--active-color': selectedColor }}
                  onClick={() => setSelectedIcon(icon.name)}
                  title={icon.label}
                >
                  {icon.component}
                  <span className="icon-label">{icon.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer */}
          <footer className="modal-footer" style={{ marginTop: '24px' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              建立專案
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default ProjectModal;
