
import { Routes, Route, Navigate } from 'react-router-dom';

import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Calendar from './pages/Calendar';
import StudyPlan from './pages/StudyPlan';
import Statistics from './pages/Statistics';
import Subjects from './pages/Subjects';
import Settings from './pages/Settings';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

import MainLayout from './components/layout/MainLayout';

function App() {
  return (
    <Routes>
      {/* LOGIN PAGE - WITHOUT MAIN LAYOUT */}
      <Route path="/login" element={<Login />} />

      {/* MAIN APPLICATION */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/study-plan" element={<StudyPlan />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/subjects" element={<Subjects />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}

export default App;
