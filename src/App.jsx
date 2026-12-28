import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import AnimeBackdrop from './components/AnimeBackdrop';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Home from './pages/Home';
import Courses from './pages/Courses';
import Lessons from './pages/Lessons';
import Playground from './pages/Playground';
import Terminal from './pages/Terminal';
import Games from './pages/Games';
import Progress from './pages/Progress';
import Visualizer from './pages/Visualizer';
import AdminConsole from './pages/AdminConsole';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProgressProvider } from './context/ProgressContext';
import { WorkspaceProvider } from './context/WorkspaceContext';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AppShell() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <AnimeBackdrop />
      <ScrollToTop />
      <Navbar />
      <main className="relative z-10 flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/lessons" element={<Lessons />} />
          <Route path="/visualizer" element={<Visualizer />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/terminal" element={<Terminal />} />
          <Route path="/games" element={<Games />} />
          <Route path="/progress" element={<Progress />} />
          {/* Hidden admin route: strictly guarded and never linked in public navigation */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin fallback="/">
                <AdminConsole />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProgressProvider>
          <WorkspaceProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </WorkspaceProvider>
        </ProgressProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
