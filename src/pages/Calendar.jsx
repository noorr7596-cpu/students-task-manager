
import './Calendar.css';
import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  X,
  CheckCircle2
} from 'lucide-react';
import useTasks from '../hooks/useTasks';

function Calendar() {
  const { tasks } = useTasks();

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Monday-based calendar alignment
  const startingDay = (firstDay.getDay() + 6) % 7;

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const today = new Date();

  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  const formatDateKey = (date) => {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  };

  const calendarDates = [
    ...Array.from({ length: startingDay }, (_, index) => ({
      id: `empty-${index}`,
      empty: true
    })),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const date = index + 1;
      const dateKey = formatDateKey(new Date(year, month, date));

      const dayTasks = tasks.filter(
        (task) => task.dueDate === dateKey
      );

      return {
        id: dateKey,
        date,
        dateKey,
        tasks: dayTasks
      };
    })
  ];

  // Complete final week for consistent calendar grid
  while (calendarDates.length % 7 !== 0) {
    calendarDates.push({
      id: `end-${calendarDates.length}`,
      empty: true
    });
  }

  const selectedTasks = selectedDate
    ? tasks.filter((task) => task.dueDate === selectedDate)
    : [];

  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="calendar-page">

      <div className="page-heading">
        <div>
          <h1>Calendar</h1>
          <p className="page-subtitle">
            Plan your study schedule and track deadlines.
          </p>
        </div>
      </div>

      <div className="card calendar-container">

        <div className="calendar-header">
          <div>
            <h2>{monthName}</h2>
            <p>Monthly Overview</p>
          </div>

          <div className="calendar-actions">
            <button
              type="button"
              onClick={previousMonth}
              aria-label="Previous month"
            >
              <ChevronLeft size={19} />
            </button>

            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>

        <div className="calendar-grid">

          {days.map((day) => (
            <div className="calendar-day-name" key={day}>
              {day}
            </div>
          ))}

          {calendarDates.map((item) => {
            if (item.empty) {
              return (
                <div
                  key={item.id}
                  className="calendar-date muted"
                />
              );
            }

            const isToday = item.dateKey === todayKey;
            const hasTasks = item.tasks.length > 0;
            const allCompleted = hasTasks &&
              item.tasks.every((task) => task.completed);

            return (
              <button
                type="button"
                key={item.id}
                className={[
                  'calendar-date',
                  isToday ? 'today' : '',
                  hasTasks ? 'has-tasks' : '',
                  allCompleted ? 'all-completed' : ''
                ].filter(Boolean).join(' ')}
                onClick={() => setSelectedDate(item.dateKey)}
                aria-label={`${item.date}, ${item.tasks.length} tasks`}
              >
                <span className="calendar-date-number">
                  {item.date}
                </span>

                {hasTasks && (
                  <span className="calendar-task-indicator">
                    {item.tasks.length > 1
                      ? `${item.tasks.length} Tasks`
                      : '1 Task'}
                  </span>
                )}
              </button>
            );
          })}

        </div>

        <div className="calendar-legend">
          <span>
            <i className="legend-dot deadline-dot" />
            Task Deadline
          </span>

          <span>
            <i className="legend-dot completed-dot" />
            Completed
          </span>

          <span>
            <i className="legend-dot today-dot" />
            Today
          </span>
        </div>

        {tasks.length === 0 && (
          <div className="calendar-empty">
            <CalendarDays size={25} />
            <p>Your upcoming deadlines will appear here.</p>
          </div>
        )}

      </div>

      {/* Selected Date Task Popup */}
      {selectedDate && (
        <div
          className="calendar-popup-overlay"
          onClick={() => setSelectedDate(null)}
        >
          <div
            className="calendar-task-popup"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="calendar-popup-header">
              <div>
                <h3>
                  {new Date(
                    `${selectedDate}T12:00:00`
                  ).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </h3>
                <p>
                  {selectedTasks.length} task
                  {selectedTasks.length !== 1 ? 's' : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                aria-label="Close popup"
              >
                <X size={19} />
              </button>
            </div>

            {selectedTasks.length > 0 ? (
              <div className="calendar-popup-task-list">
                {selectedTasks.map((task) => (
                  <div
                    className="calendar-popup-task"
                    key={task.id}
                  >
                    <div className="calendar-popup-task-title">
                      <h4>{task.title}</h4>

                      {task.completed && (
                        <CheckCircle2
                          size={17}
                          color="#16A34A"
                        />
                      )}
                    </div>

                    <p>{task.subject}</p>

                    <div className="calendar-popup-task-meta">
                      <span>
                        <Clock size={14} />
                        {task.dueTime || '11:59 PM'}
                      </span>

                      <span className={task.completed
                        ? 'completed-label'
                        : 'pending-label'}
                      >
                        {task.completed ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="calendar-popup-empty">
                <CalendarDays size={24} />
                <p>No tasks scheduled for this date.</p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default Calendar;
