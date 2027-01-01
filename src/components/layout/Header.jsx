
import './Header.css';

import {
  Menu,
  Bell,
  ChevronDown,
  CheckCheck,
  CalendarDays,
  BookOpen,
  Clock,
  Trash2,
  UserRound,
  Settings
} from 'lucide-react';

import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const getSavedProfile = () => {
  try {
    const saved = localStorage.getItem('noor_student_profile');

    return saved
      ? JSON.parse(saved)
      : {
          fullName: '',
          email: '',
          studentId: '',
          photo: ''
        };
  } catch {
    return {
      fullName: '',
      email: '',
      studentId: '',
      photo: ''
    };
  }
};

// PAGE-WISE WELCOME MESSAGES
const pageWelcomeMessages = {
  '/': "Welcome back, {name}!",
  '/dashboard': "Welcome back, {name}!",
  '/tasks': "Let's get things done!",
  '/calendar': 'Plan your days with confidence!',
  '/study-plan': 'Make every study hour count!',
  '/subjects': 'Explore and grow your knowledge!',
  '/statistics': "See how far you've come!",
  '/settings': 'Make your space your own!'
};

function Header({ setMobileOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [profile, setProfile] = useState(getSavedProfile);

  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('noor_in_app_notifications') || '[]'
      );
    } catch {
      return [];
    }
  });

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  // DYNAMIC WELCOME MESSAGE
  const displayName = profile.fullName?.trim() || 'Student';

  const welcomeMessage =
    pageWelcomeMessages[location.pathname] ||
    'Welcome to your learning space!';

  const headerMessage = welcomeMessage.replace(
    '{name}',
    displayName.split(' ')[0]
  );

  const displayInitial = displayName.charAt(0).toUpperCase();

  // SAVE NOTIFICATIONS
  useEffect(() => {
    localStorage.setItem(
      'noor_in_app_notifications',
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // LISTEN FOR PROFILE UPDATES
  useEffect(() => {
    const updateProfile = () => {
      setProfile(getSavedProfile());
    };

    window.addEventListener('noor-profile-updated', updateProfile);
    window.addEventListener('storage', updateProfile);

    return () => {
      window.removeEventListener('noor-profile-updated', updateProfile);
      window.removeEventListener('storage', updateProfile);
    };
  }, []);

  // CLOSE DROPDOWNS ON OUTSIDE CLICK
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsNotificationOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // CLOSE DROPDOWNS WHEN PAGE CHANGES
  useEffect(() => {
    setIsProfileOpen(false);
    setIsNotificationOpen(false);
  }, [location.pathname]);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // OPEN PROFILE SETTINGS
  const openProfileSettings = () => {
    setIsProfileOpen(false);
    navigate('/settings#profile-information');
  };

  return (
    <header className="app-header">

      {/* HEADER LEFT */}
      <div className="header-left">

        <button
          className="mobile-menu-button"
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        {/* PERSONALIZED WELCOME MESSAGE */}
        <div className="header-page-info">
          <h2>{headerMessage}</h2>
        </div>

      </div>

      {/* HEADER RIGHT */}
      <div className="header-right">

        {/* NOTIFICATIONS */}
        <div
          className="notification-wrapper"
          ref={notificationRef}
        >

          <button
            type="button"
            className="notification-button"
            aria-label="Notifications"
            aria-expanded={isNotificationOpen}
            onClick={() => {
              setIsNotificationOpen((previous) => !previous);
              setIsProfileOpen(false);
            }}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="notification-dot"></span>
            )}
          </button>

          {isNotificationOpen && (
            <div className="notification-dropdown">

              <div className="notification-dropdown-header">
                <div>
                  <h3>Notifications</h3>
                  <span>
                    {unreadCount} unread notifications
                  </span>
                </div>

                <button
                  type="button"
                  onClick={markAllRead}
                  title="Mark all as read"
                  aria-label="Mark all as read"
                >
                  <CheckCheck size={17} />
                </button>
              </div>

              <div className="notification-dropdown-body">

                {notifications.length === 0 ? (

                  <div className="notification-empty">
                    <Bell size={30} />
                    <strong>No notifications yet</strong>
                    <span>Your alerts will appear here.</span>
                  </div>

                ) : (

                  notifications.map((item) => (

                    <div
                      key={item.id}
                      className={`notification-item ${
                        item.read ? 'read' : 'unread'
                      }`}
                      onClick={() =>
                        setNotifications((previous) =>
                          previous.map((notification) =>
                            notification.id === item.id
                              ? { ...notification, read: true }
                              : notification
                          )
                        )
                      }
                    >

                      <div className="notification-item-icon">
                        {item.type === 'study' ? (
                          <BookOpen size={18} />
                        ) : item.type === 'deadline' ? (
                          <CalendarDays size={18} />
                        ) : (
                          <Clock size={18} />
                        )}
                      </div>

                      <div className="notification-item-content">
                        <strong>{item.title}</strong>
                        <p>{item.message}</p>
                        <span>{item.time || 'New notification'}</span>
                      </div>

                    </div>

                  ))

                )}

              </div>

              {notifications.length > 0 && (
                <button
                  type="button"
                  className="notification-clear-all"
                  onClick={clearNotifications}
                >
                  <Trash2 size={15} />
                  Clear all notifications
                </button>
              )}

            </div>
          )}

        </div>

        {/* PROFILE DROPDOWN */}
        <div
          className="header-profile-wrapper"
          ref={profileRef}
        >

          <button
            type="button"
            className={`header-user ${
              isProfileOpen ? 'profile-active' : ''
            }`}
            onClick={() => {
              setIsProfileOpen((previous) => !previous);
              setIsNotificationOpen(false);
            }}
            aria-expanded={isProfileOpen}
            aria-label="Open profile menu"
          >

            <div className="header-avatar">
              {profile.photo ? (
                <img
                  src={profile.photo}
                  alt={displayName}
                />
              ) : (
                displayInitial
              )}
            </div>

            <div className="header-user-info">
              <strong>{displayName}</strong>
              <span>{profile.email || 'Student Account'}</span>
            </div>

            <ChevronDown
              size={16}
              className={isProfileOpen ? 'profile-chevron-open' : ''}
            />

          </button>

          {isProfileOpen && (
            <div className="header-profile-dropdown">

              <div className="profile-dropdown-heading">

                <div className="profile-dropdown-avatar">
                  {profile.photo ? (
                    <img
                      src={profile.photo}
                      alt={displayName}
                    />
                  ) : (
                    displayInitial
                  )}
                </div>

                <div>
                  <strong>{displayName}</strong>
                  <span>{profile.email || 'Student Account'}</span>
                </div>

              </div>

              <div className="profile-dropdown-divider"></div>

              <button
                type="button"
                className="profile-dropdown-item"
                onClick={openProfileSettings}
              >
                <UserRound size={17} />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                className="profile-dropdown-item"
                onClick={openProfileSettings}
              >
                <Settings size={17} />
                <span>Account Settings</span>
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}

export default Header;
