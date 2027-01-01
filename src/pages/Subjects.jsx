
import { useEffect, useState } from 'react';
import './Subjects.css';

import {
  GraduationCap,
  Plus,
  BookOpen,
  Clock,
  Pencil,
  Trash2,
  X,
  Save
} from 'lucide-react';

function Subjects() {
  const [subjects, setSubjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('noor_subjects')) || [];
    } catch {
      return [];
    }
  });

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    teacher: '',
    weeklyHours: '',
    description: ''
  });

  useEffect(() => {
    localStorage.setItem('noor_subjects', JSON.stringify(subjects));
  }, [subjects]);

  const totalHours = subjects.reduce(
    (total, subject) => total + Number(subject.weeklyHours || 0),
    0
  );

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      name: '',
      teacher: '',
      weeklyHours: '',
      description: ''
    });
    setShowModal(true);
  };

  const openEditModal = (subject) => {
    setEditingId(subject.id);
    setFormData({
      name: subject.name,
      teacher: subject.teacher || '',
      weeklyHours: subject.weeklyHours,
      description: subject.description || ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert('Please enter subject name.');
      return;
    }

    if (
      formData.weeklyHours === '' ||
      Number(formData.weeklyHours) < 0 ||
      Number(formData.weeklyHours) > 168
    ) {
      alert('Please enter valid weekly study hours (0–168).');
      return;
    }

    if (editingId !== null) {
      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === editingId
            ? {
                ...subject,
                ...formData,
                name: formData.name.trim(),
                weeklyHours: Number(formData.weeklyHours)
              }
            : subject
        )
      );
    } else {
      const newSubject = {
        id: Date.now(),
        ...formData,
        name: formData.name.trim(),
        weeklyHours: Number(formData.weeklyHours)
      };

      setSubjects((prev) => [...prev, newSubject]);
    }

    closeModal();
  };

  const deleteSubject = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this subject?'
    );

    if (confirmed) {
      setSubjects((prev) =>
        prev.filter((subject) => subject.id !== id)
      );
    }
  };

  return (
    <div className="subjects-page">

      {/* PAGE HEADING */}
      <div className="page-heading">
        <div>
          <h1>My Subjects</h1>
          <p className="page-subtitle">
            Manage your subjects and monitor learning progress.
          </p>
        </div>

        <button className="primary-button" onClick={openAddModal}>
          <Plus size={17} /> Add Subject
        </button>
      </div>

      {/* SUMMARY */}
      <div className="subjects-summary">

        <div className="card subject-summary-card">
          <BookOpen size={22} />

          <div>
            <h2>{String(subjects.length).padStart(2, '0')}</h2>
            <p>Total Subjects</p>
          </div>
        </div>

        <div className="card subject-summary-card">
          <Clock size={22} />

          <div>
            <h2>{totalHours} hrs</h2>
            <p>Weekly Study Time</p>
          </div>
        </div>

      </div>

      {/* SUBJECT LIST */}
      {subjects.length === 0 ? (

        <div className="subjects-empty card">
          <GraduationCap size={42} />

          <h3>No subjects added yet</h3>

          <p>
            Add your first subject to start tracking your study progress.
          </p>

          <button className="primary-button" onClick={openAddModal}>
            <Plus size={17} /> Add Your First Subject
          </button>
        </div>

      ) : (

        <div className="subjects-grid">

          {subjects.map((subject) => (
            <div className="card subject-item-card" key={subject.id}>

              <div className="subject-item-header">
                <div className="subject-icon">
                  <BookOpen size={22} />
                </div>

                <div className="subject-actions">

                  <button
                    type="button"
                    className="subject-edit-btn"
                    onClick={() => openEditModal(subject)}
                    title="Edit Subject"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    className="subject-delete-btn"
                    onClick={() => deleteSubject(subject.id)}
                    title="Delete Subject"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>
              </div>

              <h3>{subject.name}</h3>

              {subject.teacher && (
                <p className="subject-teacher">
                  Teacher: {subject.teacher}
                </p>
              )}

              {subject.description && (
                <p className="subject-description">
                  {subject.description}
                </p>
              )}

              <div className="subject-hours">
                <Clock size={16} />
                <span>{subject.weeklyHours} hrs / week</span>
              </div>

            </div>
          ))}

        </div>

      )}

      {/* ADD / EDIT MODAL */}
      {showModal && (

        <div
          className="subject-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="subject-modal card"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="subject-modal-header">

              <div>
                <h2>
                  {editingId !== null ? 'Edit Subject' : 'Add New Subject'}
                </h2>

                <p>
                  Enter your subject details below.
                </p>
              </div>

              <button
                type="button"
                className="subject-modal-close"
                onClick={closeModal}
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="subject-form-group">
                <label>Subject Name *</label>

                <input
                  type="text"
                  name="name"
                  placeholder="e.g. English Grammar"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="subject-form-group">
                <label>Teacher Name</label>

                <input
                  type="text"
                  name="teacher"
                  placeholder="Enter teacher name"
                  value={formData.teacher}
                  onChange={handleChange}
                />
              </div>

              <div className="subject-form-group">
                <label>Weekly Study Hours *</label>

                <input
                  type="number"
                  name="weeklyHours"
                  min="0"
                  max="168"
                  step="0.5"
                  placeholder="e.g. 4"
                  value={formData.weeklyHours}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="subject-form-group">
                <label>Description</label>

                <textarea
                  name="description"
                  placeholder="Write a short description..."
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

              <div className="subject-modal-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  <Save size={16} />
                  {editingId !== null ? 'Update Subject' : 'Save Subject'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Subjects;
