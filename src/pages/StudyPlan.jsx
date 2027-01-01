
import './StudyPlan.css';
import { useState, useEffect } from 'react';
import {
  BookOpen,
  Clock,
  Target,
  Plus,
  CheckCircle2,
  Trash2,
  X
} from 'lucide-react';

function StudyPlan() {
  const [plans, setPlans] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('noor_study_plans') || '[]');
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    localStorage.setItem('noor_study_plans', JSON.stringify(plans));
  }, [plans]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.subject.trim() || !formData.startTime || !formData.endTime) {
      alert('Please fill in all fields.');
      return;
    }

    if (formData.endTime <= formData.startTime) {
      alert('End time must be later than start time.');
      return;
    }

    const newPlan = {
      id: crypto.randomUUID(),
      subject: formData.subject.trim(),
      startTime: formData.startTime,
      endTime: formData.endTime
    };

    setPlans((previous) =>
      [...previous, newPlan].sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      )
    );

    setFormData({ subject: '', startTime: '', endTime: '' });
    setShowForm(false);
  };

  const deletePlan = (id) => {
    if (window.confirm('Are you sure you want to delete this study plan?')) {
      setPlans((previous) => previous.filter((plan) => plan.id !== id));
    }
  };

  const totalMinutes = plans.reduce((total, plan) => {
    const [startHour, startMinute] = plan.startTime.split(':').map(Number);
    const [endHour, endMinute] = plan.endTime.split(':').map(Number);

    return total + (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
  }, 0);

  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  return (
    <div className="study-plan-page">
      <div className="page-heading">
        <div>
          <h1>Study Plan</h1>
          <p className="page-subtitle">
            Build better study habits with a clear daily plan.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? 'Cancel' : 'Create Study Plan'}
        </button>
      </div>

      {showForm && (
        <div className="card study-form-card">
          <h3>Create New Study Session</h3>

          <form onSubmit={handleSubmit} className="study-plan-form">
            <label>
              Subject Name
              <input
                type="text"
                placeholder="e.g. English Grammar"
                value={formData.subject}
                onChange={(e) =>
                  setFormData({ ...formData, subject: e.target.value })
                }
                required
              />
            </label>

            <label>
              Start Time
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) =>
                  setFormData({ ...formData, startTime: e.target.value })
                }
                required
              />
            </label>

            <label>
              End Time
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) =>
                  setFormData({ ...formData, endTime: e.target.value })
                }
                required
              />
            </label>

            <button type="submit" className="primary-button">
              <Plus size={16} /> Save Study Plan
            </button>
          </form>
        </div>
      )}

      <div className="study-overview-grid">
        <div className="card study-overview-card">
          <BookOpen size={22} />
          <h2>{String(plans.length).padStart(2, '0')}</h2>
          <p>Study Sessions</p>
        </div>

        <div className="card study-overview-card">
          <Clock size={22} />
          <h2>{totalHours}h {remainingMinutes}m</h2>
          <p>Daily Study Time</p>
        </div>

        <div className="card study-overview-card">
          <Target size={22} />
          <h2>{plans.length > 0 ? 'Active' : '0%'}</h2>
          <p>Study Plan Status</p>
        </div>
      </div>

      <div className="card study-schedule">
        <div className="study-schedule-header">
          <h3>Today's Study Schedule</h3>
          <span>Daily Plan</span>
        </div>

        {plans.length === 0 ? (
          <div className="study-empty">
            <CheckCircle2 size={35} />
            <h3>Your study schedule is waiting</h3>
            <p>Create a study plan to organize your subjects and study hours.</p>
          </div>
        ) : (
          <div className="study-session-list">
            {plans.map((plan) => (
              <div className="study-session-item" key={plan.id}>
                <div className="study-session-icon">
                  <BookOpen size={20} />
                </div>

                <div className="study-session-info">
                  <h4>{plan.subject}</h4>
                  <span>
                    <Clock size={13} />
                    {plan.startTime} – {plan.endTime}
                  </span>
                </div>

                <button
                  className="study-delete-button"
                  onClick={() => deletePlan(plan.id)}
                  aria-label={`Delete ${plan.subject}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudyPlan;
