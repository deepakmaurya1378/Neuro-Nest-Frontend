/* eslint-disable react/prop-types */
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiCompass } from 'react-icons/fi';
import { checkAuth } from './features/authSlice';
import Footer from './components/Footer';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import Dashboard from './pages/Dashboard';
import EmotionPage from './pages/EmotionJournal';
import SessionPage from './pages/ScheduleSession';
import MessagePage from './pages/MessageCenter';
import TherapistList from './pages/TherapistList';
import Navbar from './components/Navbar';
import EmotionDetail from './components/EmotionDetail';
import ChatPage from './components/ChatPage';
import EmotionListForTherapist from './components/EmotionListForTherapist';
import UserManual from './pages/UserManual';
import SuccessPage from './services/SuccessPage';
import FailurePage from './services/FailurePage';
import EmotionalDetailForTherapist from './components/EmotionalDetailForTherapist';
import { EmptyState, LoadingBlock } from './components/ui';

// Guards a route: waits for the auth check, redirects to login (remembering where the user
// was going), and optionally restricts the route to one role.
function ProtectedRoute({ children, role }) {
  const { isAuthenticated, authChecked, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    if (!authChecked) return <LoadingBlock />;
    return <Navigate to="/" replace state={{ from: location.pathname + location.search }} />;
  }
  if (role && user?.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function NotFound() {
  return (
    <div className="card page-narrow mt-10">
      <EmptyState
        icon={FiCompass}
        title="Page not found"
        action={<Link to="/" className="btn-primary">Go to home page</Link>}
      >
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </EmptyState>
    </div>
  );
}

// Scrolls to the top on navigation (or to #hash targets).
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function Shell() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { pathname } = useLocation();
  // Login and register use their own full-screen layout.
  const isAuthPage = !isAuthenticated && (pathname === '/' || pathname === '/register');
  const isChat = pathname.startsWith('/ChatSessions/');
  const hasNav = Boolean(user);
  const protect = (element, role) => <ProtectedRoute role={role}>{element}</ProtectedRoute>;

  return (
    <div className={`flex min-h-screen flex-col ${hasNav ? 'pb-16 lg:pb-0 lg:pl-64' : ''}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-primary">
        Skip to content
      </a>
      <ScrollManager />
      <Navbar />
      <main id="main" className={isAuthPage ? 'flex-1' : `flex-1 px-4 sm:px-8 ${isChat ? 'py-3 sm:py-6' : 'py-6 sm:py-10'}`}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/dashboard" element={protect(<Dashboard />)} />
          <Route path="/success" element={protect(<SuccessPage />, 'Client')} />
          <Route path="/failure" element={protect(<FailurePage />)} />
          <Route path="/therapist" element={protect(<TherapistList />)} />
          <Route path="/emotion/:emotionId" element={protect(<EmotionDetail />, 'Client')} />
          <Route path="/ClientNotes/:sessionId" element={protect(<EmotionalDetailForTherapist />)} />
          <Route path="/ChatSessions/:receiverId" element={protect(<ChatPage />)} />
          <Route path="/UserManual" element={protect(<UserManual />)} />
          <Route path="/emotions" element={protect(<EmotionPage />, 'Client')} />
          <Route path="/emotionsofClient" element={protect(<EmotionListForTherapist />, 'Therapist')} />
          <Route path="/sessions" element={protect(<SessionPage />)} />
          <Route path="/messages" element={protect(<MessagePage />)} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAuthPage && !isChat && <Footer />}
    </div>
  );
}

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    // The cookie is the source of truth; this confirms (or clears) the cached user.
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <Router>
      <Shell />
    </Router>
  );
}

export default App;
