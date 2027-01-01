
import './Settings.css';
import { useState, useEffect, useRef } from 'react';
import {
  User,
  Bell,
  Palette,
  Shield,
  Save,
  Sun,
  Moon,
  Monitor,
  Check,
  Pipette,
  Download,
  Trash2,
  Database,
  Lock,
  AlertTriangle,
  Upload
} from 'lucide-react';

const defaultNotifications = {
  inApp: true,
  browser: false,
  taskReminders: true,
  studyReminders: true
};

const defaultProfile = {
  fullName: '',
  email: '',
  studentId: '',
  photo: ''
};

const layoutPalettes = [
  { id: 'original', name: 'Original Purple', color: '#6D28D9' },
  { id: 'blue', name: 'Premium Blue', color: '#1D4ED8' },
  { id: 'green', name: 'Emerald Green', color: '#047857' },
  { id: 'red', name: 'Ruby Red', color: '#BE123C' },
  { id: 'orange', name: 'Sunset Orange', color: '#C2410C' }
];

function Settings() {
  // PROFILE INFORMATION
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('noor_student_profile');

      return saved
        ? { ...defaultProfile, ...JSON.parse(saved) }
        : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  const photoInputRef = useRef(null);
  const [photoError, setPhotoError] = useState('');

  // NOTIFICATIONS
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('noor_notification_settings');

      return saved
        ? { ...defaultNotifications, ...JSON.parse(saved) }
        : defaultNotifications;
    } catch {
      return defaultNotifications;
    }
  });

  // DISPLAY MODE
  const [theme, setTheme] = useState(() =>
    localStorage.getItem('noor_app_theme') || 'light'
  );

  // WEBSITE PALETTE
  const [palette, setPalette] = useState(() =>
    localStorage.getItem('noor_app_palette') || 'original'
  );

  const [layoutMode, setLayoutMode] = useState(() =>
    localStorage.getItem('noor_palette_layout') || 'light'
  );

  const [customColor, setCustomColor] = useState(() =>
    localStorage.getItem('noor_custom_layout_color') || '#6D28D9'
  );

  const [clearConfirmation, setClearConfirmation] = useState(false);

  // SAVE NOTIFICATION SETTINGS
  useEffect(() => {
    localStorage.setItem(
      'noor_notification_settings',
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // DISPLAY MODE
  useEffect(() => {
    localStorage.setItem('noor_app_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // GLOBAL WEBSITE LAYOUT THEME
  useEffect(() => {
    const root = document.documentElement;

    localStorage.setItem('noor_app_palette', palette);
    localStorage.setItem('noor_palette_layout', layoutMode);
    localStorage.setItem('noor_custom_layout_color', customColor);

    root.setAttribute('data-palette', palette);
    root.setAttribute('data-layout', layoutMode);

    if (palette === 'custom') {
      root.style.setProperty('--primary', customColor);

      root.style.setProperty(
        '--primary-dark',
        `color-mix(in srgb, ${customColor} 70%, black)`
      );

      root.style.setProperty(
        '--primary-light',
        `color-mix(in srgb, ${customColor} 18%, white)`
      );

      root.style.setProperty(
        '--primary-soft',
        `color-mix(in srgb, ${customColor} 7%, white)`
      );

      root.style.setProperty(
        '--bg-sidebar',
        `color-mix(in srgb, ${customColor} 55%, #171329)`
      );
    } else {
      root.style.removeProperty('--primary');
      root.style.removeProperty('--primary-dark');
      root.style.removeProperty('--primary-light');
      root.style.removeProperty('--primary-soft');
      root.style.removeProperty('--bg-sidebar');
    }
  }, [palette, layoutMode, customColor]);

  // PROFILE FIELD CHANGE
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // SAVE PHOTO AUTOMATICALLY
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setPhotoError('');

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a valid image.');
      e.target.value = '';
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setPhotoError('Image must be smaller than 8 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 400;

        let width = image.width;
        let height = image.height;

        if (width > height && width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        } else if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext('2d');

        if (!context) {
          setPhotoError('Unable to process this image.');
          return;
        }

        context.drawImage(image, 0, 0, width, height);

        const compressedPhoto = canvas.toDataURL(
          'image/jpeg',
          0.75
        );

        const updatedProfile = {
          ...profile,
          photo: compressedPhoto
        };

        try {
          localStorage.setItem(
            'noor_student_profile',
            JSON.stringify(updatedProfile)
          );

          setProfile(updatedProfile);

          window.dispatchEvent(
            new Event('noor-profile-updated')
          );

        } catch (error) {
          console.error('Photo save error:', error);
          setPhotoError(
            'Unable to save photo. Please try another image.'
          );
        }
      };

      image.onerror = () => {
        setPhotoError('Unable to load this image.');
      };

      image.src = reader.result;
    };

    reader.onerror = () => {
      setPhotoError('Unable to read this image.');
    };

    reader.readAsDataURL(file);
  };

  // REMOVE PHOTO AUTOMATICALLY
  const removeProfilePhoto = () => {
    const updatedProfile = {
      ...profile,
      photo: ''
    };

    try {
      localStorage.setItem(
        'noor_student_profile',
        JSON.stringify(updatedProfile)
      );

      setProfile(updatedProfile);
      setPhotoError('');

      window.dispatchEvent(
        new Event('noor-profile-updated')
      );

      if (photoInputRef.current) {
        photoInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Remove photo error:', error);
      setPhotoError('Unable to remove photo. Please try again.');
    }
  };

  // SAVE PROFILE INFORMATION
  const saveProfile = () => {
    if (!profile.fullName.trim()) {
      alert('Please enter your full name.');
      return;
    }

    try {
      localStorage.setItem(
        'noor_student_profile',
        JSON.stringify(profile)
      );

      window.dispatchEvent(
        new Event('noor-profile-updated')
      );

      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Profile save error:', error);

      alert(
        'Unable to save profile. Please try a smaller image.'
      );
    }
  };

  // CHANGE WEBSITE PALETTE
  const handlePaletteClick = (selectedPalette) => {
    if (selectedPalette === palette) {
      setLayoutMode((previous) =>
        previous === 'light' ? 'dark' : 'light'
      );
    } else {
      setPalette(selectedPalette);
      setLayoutMode('light');
    }
  };

  // CUSTOM COLOR
  const handleCustomColorChange = (color) => {
    setCustomColor(color);
    setPalette('custom');
    setLayoutMode('light');
  };

  // NOTIFICATION SETTINGS
  const handleNotificationChange = async (name, checked) => {
    if (name === 'browser' && checked) {
      if (!('Notification' in window)) {
        alert('Your browser does not support notifications.');
        return;
      }

      const permission = await Notification.requestPermission();

      if (permission !== 'granted') {
        alert('Please allow notifications in your browser settings.');
        return;
      }
    }

    setNotifications((previous) => ({
      ...previous,
      [name]: checked
    }));
  };

  // EXPORT APP DATA
  const exportAppData = () => {
    try {
      const appData = {
        application: 'Noor Graphics Student Space',
        exportedAt: new Date().toISOString(),
        storageType: 'Browser Local Storage',
        data: { ...localStorage }
      };

      const blob = new Blob(
        [JSON.stringify(appData, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;

      link.download = `student-space-backup-${new Date()
        .toISOString()
        .replace(/[:.]/g, '-')}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Data export error:', error);
      alert('Unable to export your data. Please try again.');
    }
  };

  // CLEAR APP DATA
  const clearAppData = () => {
    try {
      const appStorageKeys = [
        'noor_student_tasks',
        'noor_study_plans',
        'noor_in_app_notifications',
        'noor_notification_settings',
        'noor_app_theme',
        'noor_app_palette',
        'noor_palette_layout',
        'noor_custom_layout_color',
        'noor_student_profile',
        'noor_sent_reminder_ids'
      ];

      appStorageKeys.forEach((key) => {
        localStorage.removeItem(key);
      });

      window.location.reload();
    } catch (error) {
      console.error('Clear data error:', error);
      alert('Unable to clear app data. Please try again.');
    }
  };

  // REUSABLE NOTIFICATION TOGGLE
  const Toggle = ({ label, description, name }) => (
    <div className="notification-setting-row">
      <div className="notification-setting-info">
        <strong>{label}</strong>
        <span>{description}</span>
      </div>

      <label className="setting-toggle">
        <input
          type="checkbox"
          checked={notifications[name]}
          onChange={(e) =>
            handleNotificationChange(name, e.target.checked)
          }
        />

        <span className="toggle-slider"></span>
      </label>
    </div>
  );

  return (
    <div className="settings-page">

      {/* PAGE HEADING */}
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p className="page-subtitle">
            Manage your profile and application preferences.
          </p>
        </div>
      </div>

      {/* PROFILE INFORMATION */}
      <div
        className="settings-section card"
        id="profile-information"
      >
        <div className="settings-section-title">
          <User size={21} />

          <div>
            <h3>Profile Information</h3>
            <p>Manage your personal information and profile photo.</p>
          </div>
        </div>

        {/* PROFILE PHOTO */}
        <div className="profile-photo-section">

          <div className="profile-photo-preview">
            {profile.photo ? (
              <img
                src={profile.photo}
                alt="Profile"
              />
            ) : (
              <User size={38} />
            )}
          </div>

          <div className="profile-photo-actions">
            <strong>Profile Photo</strong>

            <p>
              Upload a JPG, PNG or other image (maximum 8 MB).
            </p>

            <div className="profile-photo-buttons">
              <button
                type="button"
                className="primary-button"
                onClick={() => photoInputRef.current?.click()}
              >
                <Upload size={16} />
                {profile.photo ? 'Change Photo' : 'Upload Photo'}
              </button>

              {profile.photo && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={removeProfilePhoto}
                >
                  <Trash2 size={16} />
                  Remove Photo
                </button>
              )}
            </div>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handlePhotoChange}
            />

            {photoError && (
              <p className="profile-photo-error">
                {photoError}
              </p>
            )}
          </div>
        </div>

        {/* PROFILE FORM */}
        <div className="settings-form">

          <label>
            Full Name

            <input
              type="text"
              name="fullName"
              value={profile.fullName}
              onChange={handleProfileChange}
              placeholder="Enter your full name"
            />
          </label>

          <label>
            Email Address

            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              placeholder="Enter your email"
            />
          </label>

          <label>
            Student ID

            <input
              type="text"
              name="studentId"
              value={profile.studentId}
              onChange={handleProfileChange}
              placeholder="Enter student ID"
            />
          </label>

          <button
            className="primary-button"
            type="button"
            onClick={saveProfile}
          >
            <Save size={16} />
            Save Changes
          </button>

        </div>
      </div>

      {/* NOTIFICATIONS */}
      <div className="settings-section card">
        <div className="settings-section-title">
          <Bell size={21} />

          <div>
            <h3>Notifications</h3>
            <p>Manage your notification preferences.</p>
          </div>
        </div>

        <div className="notification-settings">

          <Toggle
            label="In-App Notifications"
            description="Receive alerts inside your student dashboard."
            name="inApp"
          />

          <Toggle
            label="Browser Notifications"
            description="Receive popup notifications from your browser."
            name="browser"
          />

          <Toggle
            label="Task Deadline Reminders"
            description="Get reminders about upcoming task deadlines."
            name="taskReminders"
          />

          <Toggle
            label="Study Reminders"
            description="Receive reminders for your study sessions."
            name="studyReminders"
          />

        </div>
      </div>

      {/* APPEARANCE */}
      <div className="settings-section card">
        <div className="settings-section-title">
          <Palette size={21} />

          <div>
            <h3>Appearance</h3>
            <p>Customize your application colors and appearance.</p>
          </div>
        </div>

        {/* DISPLAY MODE */}
        <h4 className="appearance-subtitle">
          Display Mode
        </h4>

        <div className="theme-options">

          <button
            type="button"
            className={`theme-option ${
              theme === 'light' ? 'active' : ''
            }`}
            onClick={() => setTheme('light')}
          >
            <Sun size={21} />
            <strong>Light</strong>
            <span>Clean and bright</span>
          </button>

          <button
            type="button"
            className={`theme-option ${
              theme === 'dark' ? 'active' : ''
            }`}
            onClick={() => setTheme('dark')}
          >
            <Moon size={21} />
            <strong>Dark</strong>
            <span>Easy on the eyes</span>
          </button>

          <button
            type="button"
            className={`theme-option ${
              theme === 'system' ? 'active' : ''
            }`}
            onClick={() => setTheme('system')}
          >
            <Monitor size={21} />
            <strong>System</strong>
            <span>Follow device theme</span>
          </button>

        </div>

        {/* WEBSITE LAYOUT THEMES */}
        <div className="appearance-palette-section">

          <h4 className="appearance-subtitle">
            Website Layout Themes
          </h4>

          <p className="appearance-help">
            Choose your website theme. Select the same theme again
            to switch between Light and Dark Components layouts.
          </p>

          <div className="color-palette-grid">

            {layoutPalettes.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`color-palette-option ${
                  palette === item.id ? 'active' : ''
                }`}
                onClick={() => handlePaletteClick(item.id)}
                aria-label={`${item.name} website theme`}
              >
                <span
                  className="palette-color-preview"
                  style={{ background: item.color }}
                >
                  {palette === item.id && (
                    <Check size={19} />
                  )}
                </span>

                <strong>{item.name}</strong>

                <span className="palette-layout-label">
                  {palette === item.id
                    ? layoutMode === 'light'
                      ? 'Light Layout'
                      : 'Dark Layout'
                    : 'Select'}
                </span>
              </button>
            ))}

            {/* CUSTOM COLOR */}
            <div
              className={`custom-color-option ${
                palette === 'custom' ? 'active' : ''
              }`}
            >
              <label className="custom-color-picker">

                <input
                  type="color"
                  value={customColor}
                  onChange={(e) =>
                    handleCustomColorChange(e.target.value)
                  }
                  aria-label="Choose custom website theme color"
                />

                <span
                  className="custom-color-preview"
                  style={{ background: customColor }}
                >
                  {palette === 'custom' ? (
                    <Check size={19} />
                  ) : (
                    <Pipette size={19} />
                  )}
                </span>

                <strong>Custom Color</strong>

                <span className="palette-layout-label">
                  {palette === 'custom'
                    ? layoutMode === 'light'
                      ? 'Light Layout'
                      : 'Dark Layout'
                    : 'Choose Color'}
                </span>

              </label>
            </div>

          </div>
        </div>
      </div>

      {/* PRIVACY & SECURITY */}
      <div className="settings-section card">

        <div className="settings-section-title">
          <Shield size={21} />

          <div>
            <h3>Privacy & Security</h3>
            <p>Manage your personal data and privacy.</p>
          </div>
        </div>

        <div className="privacy-settings">

          {/* LOCAL STORAGE */}
          <div className="privacy-setting-item">

            <div className="privacy-setting-info">
              <Database size={20} />

              <div>
                <strong>Local Data Storage</strong>

                <p>
                  Your app data is currently saved in this browser.
                  It is not automatically synced to a server.
                </p>
              </div>
            </div>

            <span className="privacy-status">
              Local Storage
            </span>

          </div>

          {/* ACCOUNT SECURITY */}
          <div className="privacy-setting-item">

            <div className="privacy-setting-info">
              <Lock size={20} />

              <div>
                <strong>Account Security</strong>

                <p>
                  This version does not have server-side login
                  or password authentication.
                </p>
              </div>
            </div>

            <span className="privacy-status">
              Local App
            </span>

          </div>

          {/* EXPORT DATA */}
          <div className="privacy-setting-item">

            <div className="privacy-setting-info">
              <Download size={20} />

              <div>
                <strong>Export My Data</strong>

                <p>
                  Download a backup of your browser-stored app data
                  in JSON format.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={exportAppData}
            >
              <Download size={16} />
              Export Data
            </button>

          </div>

          {/* CLEAR DATA */}
          <div className="privacy-setting-item danger-setting">

            <div className="privacy-setting-info">
              <Trash2 size={20} />

              <div>
                <strong>Clear App Data</strong>

                <p>
                  Permanently delete only this app's saved data
                  from this browser.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="danger-button"
              onClick={() => setClearConfirmation(true)}
            >
              <Trash2 size={16} />
              Clear Data
            </button>

          </div>

          {/* CLEAR DATA CONFIRMATION */}
          {clearConfirmation && (
            <div className="privacy-confirmation">

              <div className="privacy-confirmation-message">
                <AlertTriangle size={22} />

                <div>
                  <strong>Are you absolutely sure?</strong>

                  <p>
                    This will delete this app's saved tasks,
                    study plans, profile, notifications and
                    appearance preferences from this browser.
                    This action cannot be undone. Export a backup
                    first if needed.
                  </p>
                </div>
              </div>

              <div className="privacy-confirmation-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setClearConfirmation(false)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="danger-button"
                  onClick={clearAppData}
                >
                  <Trash2 size={16} />
                  Yes, Clear Everything
                </button>

              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}

export default Settings;
