
import './TaskForm.css';
import { useState } from 'react';
import { X, Plus, Upload, File, Trash2 } from 'lucide-react';

function TaskForm({ onSubmit, onCancel, initialData }) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    subject: initialData?.subject || '',
    priority: initialData?.priority || 'Medium',
    dueDate: initialData?.dueDate || '',
    dueTime: initialData?.dueTime || '23:59'
  });

  const [attachments, setAttachments] = useState(
    initialData?.attachments || []
  );

  const [newFiles, setNewFiles] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    const validFiles = selectedFiles.filter((file) => {
      if (file.size > 2 * 1024 * 1024) {
        alert(
          `${file.name} is larger than 2MB. Please choose a smaller file.`
        );
        return false;
      }

      return true;
    });

    setNewFiles((previous) => [...previous, ...validFiles]);
    e.target.value = '';
  };

  const removeNewFile = (index) => {
    setNewFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const removeExistingFile = (index) => {
    setAttachments((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve({
          name: file.name,
          type: file.type,
          size: file.size,
          data: reader.result
        });
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.subject ||
      !formData.dueDate ||
      !formData.dueTime
    ) {
      return;
    }

    try {
      const uploadedFiles = await Promise.all(
        newFiles.map(fileToBase64)
      );

      onSubmit({
        ...formData,
        attachments: [...attachments, ...uploadedFiles]
      });
    } catch (error) {
      alert('Unable to upload files. Please try again.');
    }
  };

  return (
    <div className="task-modal-overlay">
      <div className="task-form-modal">
        <div className="task-form-header">
          <div>
            <h2>{initialData ? 'Edit Task' : 'Add New Task'}</h2>
            <p>Fill in the details of your study task.</p>
          </div>

          <button type="button" onClick={onCancel} aria-label="Close">
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            Task Title *
            <input
              type="text"
              name="title"
              placeholder="e.g. Complete English assignment"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Subject *
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
            >
              <option value="">Select Subject</option>
              <option value="English">English</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="Computer">Computer</option>
              <option value="Islamic Studies">Islamic Studies</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Priority
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </label>

          <label>
            Due Date *
            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Due Time *
            <input
              type="time"
              name="dueTime"
              value={formData.dueTime}
              onChange={handleChange}
              required
            />
          </label>

          <div className="file-upload-section">
            <label className="file-upload-label">
              Attach Files
              <span>Images, PDF, Word and other files (max 2MB each)</span>
            </label>

            <label className="file-upload-box">
              <Upload size={22} />
              <strong>Click to upload files</strong>
              <span>Choose files from your device</span>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
              />
            </label>

            {[...attachments, ...newFiles].map((file, index) => {
              const isExisting = index < attachments.length;

              return (
                <div
                  className="uploaded-file"
                  key={`${file.name}-${index}`}
                >
                  <File size={18} />

                  <div>
                    <strong>{file.name}</strong>
                    <span>
                      {(file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      isExisting
                        ? removeExistingFile(index)
                        : removeNewFile(index - attachments.length)
                    }
                    aria-label="Remove file"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="task-form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button">
              <Plus size={17} />
              {initialData ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskForm;
