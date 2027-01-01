
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserRound,
  Mail,
  Hash,
  ArrowRight,
  BookOpen,
  GraduationCap
} from 'lucide-react';

import './Login.css';

function Login() {
  const navigate = useNavigate();

  const getSavedProfile = () => {
    try {
      return JSON.parse(
        localStorage.getItem('noor_student_profile') || '{}'
      );
    } catch {
      return {};
    }
  };

  const savedProfile = getSavedProfile();

  const [formData, setFormData] = useState({
    fullName: savedProfile.fullName || '',
    email: savedProfile.email || '',
    studentId: savedProfile.studentId || ''
  });

  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError('');
  };

  const handleLogin = (event) => {
    event.preventDefault();

    const fullName = formData.fullName.trim();
    const email = formData.email.trim();
    const studentId = formData.studentId.trim();

    if (!fullName || !email || !studentId) {
      setError('Please fill in all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      const previousProfile = getSavedProfile();

      const updatedProfile = {
        ...previousProfile,
        fullName,
        email,
        studentId
      };

      localStorage.setItem(
        'noor_student_profile',
        JSON.stringify(updatedProfile)
      );

      window.dispatchEvent(
        new Event('noor-profile-updated')
      );

      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
      setError('Unable to save your information. Please try again.');
    }
  };

  return (
    <div className="login-page">

      {/* LEFT BRANDING SECTION */}
      <div className="login-brand-section">

        <div className="login-brand-content">

          {/* NOOR GRAPHICS LOGO */}
          <div className="login-brand-logo">
            <img
              src="/images/noor-graphics-logo.webp"
              alt="Noor Graphics Logo"
            />
          </div>

          {/* BRAND HEADING */}
          <h1>
            Your Learning
            <span>
              <span className="login-heading-journey">
                Journey
              </span>{' '}
              <span className="login-heading-highlight">
                Starts Here.
              </span>
            </span>
          </h1>

          {/* TAGLINE */}
          <p>
            Organize your studies, manage your tasks,
            and achieve your academic goals with confidence.
          </p>

          {/* FEATURES */}
          <div className="login-feature-list">

            <div className="login-feature">
              <BookOpen size={19} />
              <span>Smart Study Planning</span>
            </div>

            <div className="login-feature">
              <GraduationCap size={19} />
              <span>Track Your Progress</span>
            </div>

            <div className="login-feature">
              <UserRound size={19} />
              <span>Your Personal Student Space</span>
            </div>

          </div>

        </div>

        {/* FOOTER */}
        <div className="login-brand-footer">
          © {new Date().getFullYear()} Noor Graphics. All rights reserved.
        </div>

      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="login-form-section">

        <div className="login-form-wrapper">

          <div className="login-mobile-logo">
            <img
              src="/images/noor-graphics-logo.webp"
              alt="Noor Graphics Logo"
            />
          </div>

          <div className="login-heading">

            <span className="login-welcome-label">
              WELCOME TO STUDENT SPACE
            </span>

            <h2>Student Login</h2>

            <p>
              Enter your details to access your learning dashboard.
            </p>

          </div>

          <form
            className="login-form"
            onSubmit={handleLogin}
          >

            {/* FULL NAME */}
            <div className="login-input-group">

              <label htmlFor="fullName">
                Full Name
              </label>

              <div className="login-input-wrapper">
                <UserRound size={18} />

                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

            </div>

            {/* EMAIL */}
            <div className="login-input-group">

              <label htmlFor="email">
                Email Address
              </label>

              <div className="login-input-wrapper">
                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

            </div>

            {/* STUDENT ID */}
            <div className="login-input-group">

              <label htmlFor="studentId">
                Student ID
              </label>

              <div className="login-input-wrapper">
                <Hash size={18} />

                <input
                  id="studentId"
                  type="text"
                  name="studentId"
                  placeholder="Enter your student ID"
                  value={formData.studentId}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="login-submit-button"
            >
              Access My Dashboard
              <ArrowRight size={19} />
            </button>

          </form>

          <p className="login-bottom-text">
            Your personal space for learning and growth.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;
