import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon 
} from 'lucide-react';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const CalendarView = ({ onAddTask, onEditTask }) => {
  const { tasks, projects } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Monthly grid calculations
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // Day of week (0-6)
  const daysInMonth = new Date(year, month + 1, 0).getDate(); // Number of days
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarDays = [];

  // 1. Fill previous month's trailing days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const dayVal = daysInPrevMonth - i;
    const dateStr = new Date(year, month - 1, dayVal).toISOString().split('T')[0];
    calendarDays.push({
      day: dayVal,
      isCurrentMonth: false,
      dateStr
    });
  }

  // 2. Fill current month's days
  const todayStr = new Date().toISOString().split('T')[0];
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(year, month, i);
    // Solve timezone issues
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset*60*1000));
    const dateStr = localDate.toISOString().split('T')[0];
    
    calendarDays.push({
      day: i,
      isCurrentMonth: true,
      isToday: dateStr === todayStr,
      dateStr
    });
  }

  // 3. Fill next month's leading days to complete grid rows
  const remainingCells = 42 - calendarDays.length; // standard 6-row grid
  for (let i = 1; i <= remainingCells; i++) {
    const dateStr = new Date(year, month + 1, i).toISOString().split('T')[0];
    calendarDays.push({
      day: i,
      isCurrentMonth: false,
      dateStr
    });
  }

  // Find tasks matching date
  const getTasksForDate = (dateStr) => {
    return tasks.filter(t => t.dueDate === dateStr);
  };

  const getPriorityClass = (priority) => {
    return `cal-priority-${priority}`;
  };

  return (
    <div className="calendar-view-container">
      {/* Calendar Header Control Bar */}
      <header className="calendar-header-bar">
        <div className="calendar-title-wrapper">
          <CalendarIcon size={24} className="cal-title-icon" />
          <h2>
            {year}年 {month + 1}月
          </h2>
        </div>
        <div className="calendar-nav-controls">
          <button onClick={handleToday} className="btn btn-secondary btn-today">
            今天
          </button>
          <div className="btn-group-nav">
            <button onClick={handlePrevMonth} className="btn-icon">
              <ChevronLeft size={20} />
            </button>
            <button onClick={handleNextMonth} className="btn-icon">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Weekday Titles */}
      <div className="calendar-weekdays-grid">
        {WEEKDAYS.map((day, idx) => (
          <div key={day} className={`weekday-cell ${idx === 0 || idx === 6 ? 'weekend' : ''}`}>
            {day}
          </div>
        ))}
      </div>

      {/* Monthly Days Grid */}
      <div className="calendar-days-grid">
        {calendarDays.map((dayObj, idx) => {
          const dayTasks = getTasksForDate(dayObj.dateStr);
          return (
            <div 
              key={`${dayObj.dateStr}-${idx}`}
              className={`day-cell ${!dayObj.isCurrentMonth ? 'other-month' : ''} ${dayObj.isToday ? 'is-today' : ''}`}
              onClick={() => onAddTask(dayObj.dateStr)}
            >
              {/* Day Number Header */}
              <div className="day-number-header">
                <span className="day-num-text">{dayObj.day}</span>
                {dayObj.isToday && <span className="today-glow-dot"></span>}
                <button 
                  className="btn-add-day-task"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddTask(dayObj.dateStr);
                  }}
                  title="新增任務"
                >
                  <Plus size={12} />
                </button>
              </div>

              {/* Day Tasks List */}
              <div className="day-tasks-wrapper">
                {dayTasks.slice(0, 3).map(task => {
                  const project = projects.find(p => p.id === task.project);
                  return (
                    <div 
                      key={task.id}
                      className={`cal-task-pill ${task.completed ? 'completed' : ''} ${getPriorityClass(task.priority)}`}
                      style={{ 
                        '--task-color': project?.color || 'var(--color-primary)',
                        '--task-color-transparent': `${project?.color || 'var(--color-primary)'}15`
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditTask(task);
                      }}
                      title={task.title}
                    >
                      <span className="cal-task-dot"></span>
                      <span className="cal-task-title">{task.title}</span>
                    </div>
                  );
                })}
                {dayTasks.length > 3 && (
                  <div className="cal-more-tasks">
                    還有 {dayTasks.length - 3} 項任務...
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;
