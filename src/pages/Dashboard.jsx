
import './Dashboard.css';
import { useMemo, useState, useEffect } from 'react';

import {
  CalendarDays,
  CheckCircle2,
  Clock,
  BookOpen,
  Circle,
  Check,
  GraduationCap
} from 'lucide-react';

import useTasks from '../hooks/useTasks';

function Dashboard() {
  const { tasks, completedTasks, pendingTasks, toggleTask } = useTasks();

  const [today, setToday] = useState(new Date());

  const [subjects, setSubjects] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('noor_subjects') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [studyPlans, setStudyPlans] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('noor_study_plans') || '[]'
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const refreshDashboard = () => {
      try {
        setSubjects(
          JSON.parse(localStorage.getItem('noor_subjects') || '[]')
        );

        setStudyPlans(
          JSON.parse(localStorage.getItem('noor_study_plans') || '[]')
        );

        setToday(new Date());
      } catch (error) {
        console.error('Dashboard refresh error:', error);
      }
    };

    window.addEventListener('storage', refreshDashboard);
    window.addEventListener('focus', refreshDashboard);

    return () => {
      window.removeEventListener('storage', refreshDashboard);
      window.removeEventListener('focus', refreshDashboard);
    };
  }, []);

  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  // TASKS DUE TODAY
  const todaysTasks = tasks.filter(
    (task) => task.dueDate === todayKey
  );

  // STUDY PLAN SUBJECT-WISE DURATION
  const getMinutes = (start, end) => {
    if (!start || !end) return 0;

    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);

    return Math.max(
      0,
      (eh * 60 + em) - (sh * 60 + sm)
    );
  };

  const studyActivity = useMemo(() => {
    const activity = {};

    studyPlans.forEach((plan) => {
      const name = plan.subject?.trim() || 'Other';

      if (!activity[name]) {
        activity[name] = 0;
      }

      activity[name] += getMinutes(
        plan.startTime,
        plan.endTime
      );
    });

    return Object.entries(activity)
      .map(([name, minutes]) => ({
        name,
        minutes
      }))
      .sort((a, b) => b.minutes - a.minutes);
  }, [studyPlans]);

  const totalStudyMinutes = studyActivity.reduce(
    (total, item) => total + item.minutes,
    0
  );

  const maxStudyMinutes = Math.max(
    ...studyActivity.map((item) => item.minutes),
    1
  );

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    if (hours === 0) return `${remaining} min`;

    if (remaining === 0) return `${hours} hrs`;

    return `${hours}h ${remaining}m`;
  };

  return (
    <div className="dashboard-page">

      {/* PAGE HEADING */}
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>

          <p className="page-subtitle">
            Welcome back! Here's your study overview.
          </p>
        </div>
      </div>

      {/* WELCOME BANNER */}
      <section className="welcome-banner">

        <div>
          <span>YOUR LEARNING JOURNEY</span>

          <h2>Stay focused. Keep growing!</h2>

          <p>
            Small daily efforts lead to big achievements.
          </p>
        </div>

        <div className="welcome-icon">
          <img
            src="/images/education-illustration.png"
            alt="Education Illustration"
          />
        </div>

      </section>

      {/* STATISTICS */}
      <section className="stats-grid">

        <div className="card stat-card">
          <div className="stat-icon purple">
            <BookOpen size={21} />
          </div>

          <p>Total Tasks</p>
          <h2>{String(tasks.length).padStart(2, '0')}</h2>
          <span>Tasks created</span>
        </div>

        <div className="card stat-card">
          <div className="stat-icon green">
            <CheckCircle2 size={21} />
          </div>

          <p>Completed</p>
          <h2>{String(completedTasks.length).padStart(2, '0')}</h2>
          <span>Tasks completed</span>
        </div>

        <div className="card stat-card">
          <div className="stat-icon orange">
            <Clock size={21} />
          </div>

          <p>Pending</p>
          <h2>{String(pendingTasks.length).padStart(2, '0')}</h2>
          <span>Tasks remaining</span>
        </div>

        <div className="card stat-card">
          <div className="stat-icon blue">
            <CalendarDays size={21} />
          </div>

          <p>Study Sessions</p>
          <h2>{String(studyPlans.length).padStart(2, '0')}</h2>
          <span>Planned sessions</span>
        </div>

      </section>

      {/* DASHBOARD PANELS */}
      <section className="dashboard-grid">

        {/* TODAY'S TASKS */}
        <div className="card dashboard-panel">

          <div className="dashboard-panel-heading">
            <div>
              <h3>Today's Tasks</h3>

              <p>
                {todaysTasks.length} tasks scheduled for today
              </p>
            </div>

            <CalendarDays size={21} />
          </div>

          {todaysTasks.length === 0 ? (

            <div className="dashboard-empty">
              <CheckCircle2 size={34} />

              <h4>No tasks for today</h4>

              <p>
                Your tasks scheduled for today will appear here.
              </p>
            </div>

          ) : (

            <div className="dashboard-task-list">

              {todaysTasks.map((task) => (

                <div
                  className={`dashboard-task-item ${
                    task.completed ? 'completed' : ''
                  }`}
                  key={task.id}
                >

                  <button
                    type="button"
                    className="dashboard-task-check"
                    onClick={() => toggleTask(task.id)}
                    aria-label={
                      task.completed
                        ? 'Mark task incomplete'
                        : 'Mark task complete'
                    }
                  >
                    {task.completed ? (
                      <Check size={17} />
                    ) : (
                      <Circle size={19} />
                    )}
                  </button>

                  <div className="dashboard-task-info">
                    <strong>{task.title}</strong>

                    <span>
                      {task.subject || 'General'}
                      {' • '}
                      {task.dueTime || '23:59'}
                    </span>
                  </div>

                  <span className="dashboard-task-status">
                    {task.completed ? 'Done' : 'Pending'}
                  </span>

                </div>

              ))}

            </div>

          )}

        </div>

        {/* STUDY PROGRESS */}
        <div className="card dashboard-panel">

          <div className="dashboard-panel-heading">
            <div>
              <h3>Study Progress</h3>

              <p>
                Your planned subject-wise study time
              </p>
            </div>

            <GraduationCap size={22} />
          </div>

          <div className="dashboard-study-total">
            <Clock size={17} />

            <span>
              Total planned time: {formatDuration(totalStudyMinutes)}
            </span>
          </div>

          {studyActivity.length === 0 ? (

            <div className="dashboard-empty">
              <BookOpen size={34} />

              <h4>No study plans yet</h4>

              <p>
                Create study sessions to see your study progress here.
              </p>
            </div>

          ) : (

            <div className="dashboard-study-list">

              {studyActivity.map((item) => (

                <div
                  className="dashboard-study-item"
                  key={item.name}
                >

                  <div className="dashboard-study-info">
                    <strong>{item.name}</strong>

                    <span>
                      {formatDuration(item.minutes)}
                    </span>
                  </div>

                  <div className="dashboard-study-track">
                    <div
                      className="dashboard-study-fill"
                      style={{
                        width: `${(item.minutes / maxStudyMinutes) * 100}%`
                      }}
                    />
                  </div>

                </div>

              ))}

            </div>

          )}

          {subjects.length > 0 && (
            <div className="dashboard-subject-count">
              <BookOpen size={15} />
              {subjects.length} subjects added
            </div>
          )}

        </div>

      </section>

    </div>
  );
}

export default Dashboard;
