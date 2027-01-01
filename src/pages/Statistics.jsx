
import './Statistics.css';
import { useMemo } from 'react';
import useTasks from '../hooks/useTasks';

import {
  TrendingUp,
  CheckCircle2,
  Clock,
  Target,
  BookOpen,
  AlertCircle,
  ClipboardList
} from 'lucide-react';

function Statistics() {
  const { tasks, completedTasks, pendingTasks } = useTasks();

  const studyPlans = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem('noor_study_plans') || '[]'
      );
    } catch {
      return [];
    }
  }, []);

  // TASK STATISTICS
  const totalTasks = tasks.length;
  const completedCount = completedTasks.length;
  const pendingCount = pendingTasks.length;

  const overdueTasks = pendingTasks.filter((task) => {
    if (!task.dueDate) return false;

    const deadline = new Date(
      `${task.dueDate}T${task.dueTime || '23:59'}:00`
    );

    return !Number.isNaN(deadline.getTime()) &&
      deadline < new Date();
  });

  const completionRate = totalTasks > 0
    ? Math.round((completedCount / totalTasks) * 100)
    : 0;

  // DAILY PLANNED STUDY HOURS
  const getMinutes = (start, end) => {
    if (!start || !end) return 0;

    const [startHour, startMinute] = start.split(':').map(Number);
    const [endHour, endMinute] = end.split(':').map(Number);

    const startTotal = startHour * 60 + startMinute;
    const endTotal = endHour * 60 + endMinute;

    return Math.max(0, endTotal - startTotal);
  };

  const totalStudyMinutes = studyPlans.reduce(
    (total, plan) =>
      total + getMinutes(plan.startTime, plan.endTime),
    0
  );

  const studyHours = Math.floor(totalStudyMinutes / 60);
  const studyMinutes = totalStudyMinutes % 60;

  // SUBJECT-WISE STUDY ACTIVITY
  const subjectActivity = Object.values(
    studyPlans.reduce((result, plan) => {
      const name = plan.subject?.trim() || 'Other';

      if (!result[name]) {
        result[name] = {
          name,
          minutes: 0
        };
      }

      result[name].minutes += getMinutes(
        plan.startTime,
        plan.endTime
      );

      return result;
    }, {})
  ).sort((a, b) => b.minutes - a.minutes);

  const maxSubjectMinutes = Math.max(
    ...subjectActivity.map((item) => item.minutes),
    1
  );

  // TASK PERFORMANCE
  const taskPerformance = [
    {
      label: 'Completed',
      count: completedCount,
      color: '#16a34a'
    },
    {
      label: 'Pending',
      count: pendingCount,
      color: '#7c3aed'
    },
    {
      label: 'Overdue',
      count: overdueTasks.length,
      color: '#dc3545'
    }
  ];

  const maxTaskCount = Math.max(
    ...taskPerformance.map((item) => item.count),
    1
  );

  return (
    <div className="statistics-page">

      {/* PAGE HEADING */}
      <div className="page-heading">
        <div>
          <h1>Statistics</h1>
          <p className="page-subtitle">
            Track your academic performance and progress.
          </p>
        </div>
      </div>

      {/* STATISTICS CARDS */}
      <div className="statistics-cards">

        <div className="card statistics-card">
          <div className="statistics-icon green">
            <CheckCircle2 size={22} />
          </div>

          <h2>{completedCount}</h2>
          <p>Completed Tasks</p>
        </div>

        <div className="card statistics-card">
          <div className="statistics-icon purple">
            <ClipboardList size={22} />
          </div>

          <h2>{pendingCount}</h2>
          <p>Pending Tasks</p>
        </div>

        <div className="card statistics-card">
          <div className="statistics-icon blue">
            <Clock size={22} />
          </div>

          <h2>
            {studyHours}h {studyMinutes}m
          </h2>
          <p>Daily Planned Study Time</p>
        </div>

        <div className="card statistics-card">
          <div className="statistics-icon orange">
            <TrendingUp size={22} />
          </div>

          <h2>{completionRate}%</h2>
          <p>Task Completion Rate</p>
        </div>

      </div>

      {/* CHARTS */}
      <div className="statistics-grid">

        {/* SUBJECT STUDY ACTIVITY */}
        <div className="card statistics-panel">

          <div className="statistics-panel-heading">
            <div>
              <h3>Study Activity by Subject</h3>
              <p>Your planned daily study schedule.</p>
            </div>

            <BookOpen size={21} />
          </div>

          {subjectActivity.length === 0 ? (

            <div className="statistics-empty">
              <BookOpen size={34} />

              <h4>No study activity yet</h4>

              <p>
                Create study sessions in Study Plan to see
                your subject-wise study hours here.
              </p>
            </div>

          ) : (

            <div className="statistics-bar-list">

              {subjectActivity.map((item) => {
                const hours = Math.floor(item.minutes / 60);
                const minutes = item.minutes % 60;

                const percentage =
                  (item.minutes / maxSubjectMinutes) * 100;

                return (
                  <div
                    className="statistics-bar-item"
                    key={item.name}
                  >

                    <div className="statistics-bar-info">
                      <strong>{item.name}</strong>

                      <span>
                        {hours}h {minutes}m
                      </span>
                    </div>

                    <div className="statistics-bar-track">
                      <div
                        className="statistics-bar-fill study-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                  </div>
                );
              })}

            </div>

          )}

        </div>

        {/* TASK PERFORMANCE */}
        <div className="card statistics-panel">

          <div className="statistics-panel-heading">
            <div>
              <h3>Task Performance</h3>
              <p>Your current task status overview.</p>
            </div>

            <Target size={21} />
          </div>

          {totalTasks === 0 ? (

            <div className="statistics-empty">
              <ClipboardList size={34} />

              <h4>No tasks available</h4>

              <p>
                Add tasks and update their completion status
                to see your performance here.
              </p>
            </div>

          ) : (

            <div className="statistics-performance">

              <div className="statistics-performance-summary">
                <div>
                  <strong>{completionRate}%</strong>
                  <span>Completion Rate</span>
                </div>

                <div className="statistics-total-tasks">
                  <span>Total Tasks</span>
                  <strong>{totalTasks}</strong>
                </div>
              </div>

              <div className="statistics-progress-track">
                <div
                  className="statistics-progress-fill"
                  style={{ width: `${completionRate}%` }}
                />
              </div>

              <div className="statistics-task-bars">

                {taskPerformance.map((item) => (
                  <div
                    className="statistics-task-row"
                    key={item.label}
                  >

                    <div className="statistics-task-label">
                      <span
                        className="statistics-task-dot"
                        style={{ background: item.color }}
                      />

                      <span>{item.label}</span>
                    </div>

                    <div className="statistics-task-bar-track">
                      <div
                        className="statistics-task-bar-fill"
                        style={{
                          width: `${(item.count / maxTaskCount) * 100}%`,
                          background: item.color
                        }}
                      />
                    </div>

                    <strong>{item.count}</strong>

                  </div>
                ))}

              </div>

            </div>

          )}

        </div>

      </div>

      {/* OVERDUE INFORMATION */}
      <div className="card statistics-insight">

        <div className="statistics-insight-icon">
          <AlertCircle size={22} />
        </div>

        <div>
          <h3>Task Deadline Overview</h3>

          <p>
            You currently have <strong>{overdueTasks.length}</strong>{' '}
            overdue {overdueTasks.length === 1 ? 'task' : 'tasks'}.
            {overdueTasks.length > 0
              ? ' Review your deadlines and update your pending tasks.'
              : ' Great! You have no overdue tasks.'}
          </p>
        </div>

      </div>

    </div>
  );
}

export default Statistics;
