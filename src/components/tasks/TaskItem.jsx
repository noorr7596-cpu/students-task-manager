
import {
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  CalendarDays,
  Paperclip,
  File
} from 'lucide-react';

import './TaskItem.css';

function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const formattedDate = task.dueDate
    ? new Date(task.dueDate + 'T00:00:00').toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'No due date';

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <button
        className="task-check"
        onClick={() => onToggle(task.id)}
        aria-label="Toggle task completion"
      >
        {task.completed ? (
          <CheckCircle2 size={22} />
        ) : (
          <Circle size={22} />
        )}
      </button>

      <div className="task-item-content">
        <h4>{task.title}</h4>

        <div className="task-item-meta">
          <span>{task.subject}</span>

          <span>
            <CalendarDays size={13} />
            {formattedDate}
          </span>

          <span className={`priority ${(task.priority || 'Medium').toLowerCase()}`}>
            {task.priority || 'Medium'}
          </span>
        </div>

        {task.attachments?.length > 0 && (
          <div className="task-attachments">
            <div className="attachment-heading">
              <Paperclip size={14} />
              <span>{task.attachments.length} Attached File(s)</span>
            </div>

            <div className="attachment-list">
              {task.attachments.map((file, index) => (
                <a
                  key={`${file.name}-${index}`}
                  href={file.data}
                  target="_blank"
                  rel="noreferrer"
                  download={file.name}
                  className="task-attachment-link"
                >
                  <File size={15} />
                  <span>{file.name}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="task-item-actions">
        <button onClick={() => onEdit(task)} aria-label="Edit task">
          <Pencil size={17} />
        </button>

        <button onClick={() => onDelete(task.id)} aria-label="Delete task">
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
}

export default TaskItem;
