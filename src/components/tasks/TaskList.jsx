import './TaskList.css';
import TaskItem from './TaskItem';
import { ClipboardList } from 'lucide-react';

function TaskList({ tasks, onToggle, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return (
      <div className="empty-tasks">
        <div className="empty-task-icon">
          <ClipboardList size={30} />
        </div>

        <h3>No tasks found</h3>
        <p>Add a new task to organize your study routine.</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default TaskList;