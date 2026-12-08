import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { ThemeProvider } from './lib/theme';
import { ToastProvider } from './lib/toast';
import { AuthProvider } from './lib/auth';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminRoute } from './components/auth/AdminRoute';
import { LandingPage } from './pages/Landing';
import { LoginPage } from './pages/Login';
import { SignupPage } from './pages/Signup';
import { MemberDashboardPage } from './pages/app/Dashboard';
import { TimetablePage } from './pages/app/Timetable';
import { MyBookingsPage } from './pages/app/MyBookings';
import { MemberPlansPage } from './pages/app/Plans';
import { MemberProfilePage } from './pages/app/Profile';
import { AdminOverviewPage } from './pages/admin/Overview';
import { AdminClassesPage } from './pages/admin/Classes';
import { AdminSchedulesPage } from './pages/admin/Schedules';
import { AdminTrainersPage } from './pages/admin/Trainers';
import { AdminPlansPage } from './pages/admin/Plans';
import { AdminBookingsPage } from './pages/admin/Bookings';
import { AdminMembersPage } from './pages/admin/Members';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<MemberDashboardPage />} />
          <Route path="/app/timetable" element={<TimetablePage />} />
          <Route path="/app/bookings" element={<MyBookingsPage />} />
          <Route path="/app/plans" element={<MemberPlansPage />} />
          <Route path="/app/profile" element={<MemberProfilePage />} />
          <Route path="/app/*" element={<Navigate to="/app" replace />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminOverviewPage />} />
          <Route path="/admin/classes" element={<AdminClassesPage />} />
          <Route path="/admin/schedules" element={<AdminSchedulesPage />} />
          <Route path="/admin/trainers" element={<AdminTrainersPage />} />
          <Route path="/admin/plans" element={<AdminPlansPage />} />
          <Route path="/admin/bookings" element={<AdminBookingsPage />} />
          <Route path="/admin/members" element={<AdminMembersPage />} />
          <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <AnimatedRoutes />
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
