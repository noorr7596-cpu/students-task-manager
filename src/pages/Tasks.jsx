import './Tasks.css';

import { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock
} from 'lucide-react';

import useTasks from '../hooks/useTasks';
import TaskForm from '../components/tasks/TaskForm';
import TaskList from '../components/tasks/TaskList';

function Tasks() {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    completedTasks,
    pendingTasks
  } = useTasks();

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const handleAddTask = (taskData) => {
    addTask(taskData);
    setShowForm(false);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleUpdateTask = (taskData) => {
    updateTask(editingTask.id, taskData);
    setEditingTask(null);
    setShowForm(false);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.subject.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Pending' && !task.completed) ||
      (filter === 'Completed' && task.completed);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="tasks-page">

      <div className="page-heading task-heading">
        <div>
          <h1>My Tasks</h1>
          <p className="page-subtitle">
            Organize your work and stay on track.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} />
          Add New Task
        </button>
      </div>

      <div className="task-toolbar card">
        <div className="task-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search your tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="task-filter">
          <Filter size={17} />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Tasks</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="task-summary">

        <div className="card task-summary-card">
          <Clock size={20} />
          <div>
            <strong>{pendingTasks.length}</strong>
            <span>Pending Tasks</span>
          </div>
        </div>

        <div className="card task-summary-card">
          <CheckCircle2 size={20} />
          <div>
            <strong>{completedTasks.length}</strong>
            <span>Completed Tasks</span>
          </div>
        </div>

      </div>

      <div className="card task-list-panel">

        <div className="task-list-header">
          <h3>All Tasks</h3>
          <span>{filteredTasks.length} Tasks</span>
        </div>

        <TaskList
          tasks={filteredTasks}
          onToggle={toggleTask}
          onEdit={handleEditTask}
          onDelete={deleteTask}
        />

      </div>

      {showForm && (
        <TaskForm
          key={editingTask?.id || 'new-task'}
          initialData={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleAddTask}
          onCancel={handleCloseForm}
        />
      )}

    </div>
  );
}

export default Tasks;