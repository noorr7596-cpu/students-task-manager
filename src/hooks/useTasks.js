
import { useCallback, useEffect } from 'react';
import useLocalStorage from './useLocalStorage';

function useTasks() {
  const [tasks, setTasks] = useLocalStorage('noor_student_tasks', []);

  const addTask = useCallback((taskData) => {
    const newTask = {
      id: crypto.randomUUID(),
      title: taskData.title,
      subject: taskData.subject,
      priority: taskData.priority,
      dueDate: taskData.dueDate,
      dueTime: taskData.dueTime || '23:59',
      attachments: taskData.attachments || [],
      completed: false,
      createdAt: new Date().toISOString()
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);
  }, [setTasks]);

  const updateTask = useCallback((id, updatedData) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id ? { ...task, ...updatedData } : task
      )
    );
  }, [setTasks]);

  const deleteTask = useCallback((id) => {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
  }, [setTasks]);

  const toggleTask = useCallback((id) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }, [setTasks]);

  // Task Deadline and Study Session Reminders
  useEffect(() => {
    const checkReminders = () => {
      try {
        const settings = JSON.parse(
          localStorage.getItem('noor_notification_settings') || '{}'
        );

        if (!settings.inApp && !settings.browser) return;

        const storedNotifications = JSON.parse(
          localStorage.getItem('noor_in_app_notifications') || '[]'
        );

        let updatedNotifications = [...storedNotifications];
        let changed = false;

        const sendReminder = (id, type, title, message) => {
          const alreadyExists = updatedNotifications.some(
            (item) => item.id === id
          );

          if (alreadyExists) return;

          updatedNotifications.unshift({
            id,
            type,
            title,
            message,
            time: 'Just now',
            read: false
          });

          changed = true;

          if (
            settings.browser &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            new Notification(title, { body: message });
          }
        };

        // Two-hour Task Deadline Reminders
        if (settings.taskReminders !== false) {
          const now = new Date();

          const sentReminders = JSON.parse(
            localStorage.getItem('noor_sent_reminder_ids') || '[]'
          );

          tasks.forEach((task) => {
            if (task.completed || !task.dueDate || !task.dueTime) return;

            const deadline = new Date(
              `${task.dueDate}T${task.dueTime}:00`
            );

            if (Number.isNaN(deadline.getTime())) return;

            const reminderTime = new Date(
              deadline.getTime() - 2 * 60 * 60 * 1000
            );

            const reminderId =
              `deadline-2h-${task.id}-${task.dueDate}-${task.dueTime}`;

            // Allow a missed reminder after reopening the app,
            // but never send it after the task deadline.
            if (
              now >= reminderTime &&
              now < deadline &&
              !sentReminders.includes(reminderId)
            ) {
              sendReminder(
                reminderId,
                'deadline',
                'Task Deadline in 2 Hours',
                `${task.title} (${task.subject}) is due in 2 hours.`
              );

              sentReminders.push(reminderId);
            }
          });

          localStorage.setItem(
            'noor_sent_reminder_ids',
            JSON.stringify(sentReminders)
          );
        }

        // Study Session Reminders
        if (settings.studyReminders !== false) {
          const plans = JSON.parse(
            localStorage.getItem('noor_study_plans') || '[]'
          );

          const now = new Date();

          const currentTime =
            `${String(now.getHours()).padStart(2, '0')}:` +
            `${String(now.getMinutes()).padStart(2, '0')}`;

          plans.forEach((plan) => {
            if (plan.startTime !== currentTime) return;

            const todayKey = now.toLocaleDateString('en-CA');

            sendReminder(
              `study-${plan.id}-${todayKey}`,
              'study',
              'Study Session Starting',
              `It's time to study ${plan.subject}. Your session ends at ${plan.endTime}.`
            );
          });
        }

        // Save notifications
        if (changed && settings.inApp) {
          localStorage.setItem(
            'noor_in_app_notifications',
            JSON.stringify(updatedNotifications)
          );
        }
      } catch (error) {
        console.error('Reminder error:', error);
      }
    };

    checkReminders();

    const interval = setInterval(checkReminders, 15000);

    return () => clearInterval(interval);
  }, [tasks]);

  const completedTasks = tasks.filter((task) => task.completed);
  const pendingTasks = tasks.filter((task) => !task.completed);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    completedTasks,
    pendingTasks
  };
}

export default useTasks;
