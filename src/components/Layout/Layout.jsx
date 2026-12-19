import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import {
    Home, CalendarDays, Timer, Target, LayoutGrid,
    BarChart3, BookOpen, Lightbulb, Gift, Layers, FileText,
    Plus, Sun, Moon, X
} from 'lucide-react';
import Sidebar from './Sidebar';
import QuickAddTaskModal from '../Planner/QuickAddTaskModal';
import DailyCheckInModal from '../Planner/DailyCheckInModal';
import { Toaster } from 'react-hot-toast';

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
}

export default function Layout() {
    const [timerActive, setTimerActive] = useState(false);
    const [showQuickAdd, setShowQuickAdd] = useState(false);
    const [showMoreSheet, setShowMoreSheet] = useState(false);
    const [isDark, setIsDark] = useState(() => localStorage.getItem('planner-theme') === 'dark');
    const location = useLocation();

    useEffect(() => {
        setShowMoreSheet(false);
    }, [location.pathname]);

    // Poll localStorage to detect active timer (works across pages)
    useEffect(() => {
        function check() {
            try {
                const raw = localStorage.getItem('study_timer_state');
                if (!raw) { setTimerActive(false); return; }
                const state = JSON.parse(raw);
                setTimerActive(state.status === 'running' || state.status === 'paused');
            } catch { setTimerActive(false); }
        }
        check();
        const id = setInterval(check, 2000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const openHandler = () => setShowQuickAdd(true);
        window.addEventListener('open-quick-add', openHandler);
        return () => window.removeEventListener('open-quick-add', openHandler);
    }, []);

    function toggleTheme() {
        const next = isDark ? 'light' : 'dark';
        localStorage.setItem('planner-theme', next);
        document.documentElement.setAttribute('data-theme', next);
        setIsDark(!isDark);
    }

    const moreActive = ['/stats', '/journal', '/skills', '/ideas', '/rewards', '/notes'].some(p =>
        location.pathname.startsWith(p)
    );

    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main-content">
                {/* Mobile Top App Bar */}
                <header className="mobile-top-bar">
                    <div className="mobile-top-brand">
                        <div className="mobile-avatar">M</div>
                        <div className="mobile-top-meta">
                            <span className="mobile-top-greeting">{getGreeting()}</span>
                            <span className="mobile-top-title">My Planner</span>
                        </div>
                    </div>
                    <div className="mobile-top-actions">
                        <button
                            className="icon-circle-btn dark"
                            onClick={() => setShowQuickAdd(true)}
                            aria-label="Add new task"
                        >
                            <Plus size={18} />
                        </button>
                        <button
                            className="icon-circle-btn"
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                        >
                            {isDark ? <Sun size={17} /> : <Moon size={17} />}
                        </button>
                    </div>
                </header>

                <Outlet />
            </main>

            {/* Mobile Floating Pill Bottom Nav */}
            <nav className="mobile-nav" aria-label="Primary navigation">
                <NavLink to="/" end className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
                    <Home size={19} />
                    <span>Home</span>
                </NavLink>
                <NavLink to="/calendar" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
                    <CalendarDays size={19} />
                    <span>Calendar</span>
                </NavLink>
                <NavLink to="/study" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
                    <div style={{ position: 'relative', display: 'inline-flex' }}>
                        <Timer size={19} />
                        {timerActive && <span className="timer-active-dot" />}
                    </div>
                    <span>Study</span>
                </NavLink>
                <NavLink to="/goals" className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}>
                    <Target size={19} />
                    <span>Goals</span>
                </NavLink>
                <button
                    type="button"
                    className={`mobile-nav-item ${moreActive || showMoreSheet ? 'active' : ''}`}
                    onClick={() => setShowMoreSheet(true)}
                >
                    <LayoutGrid size={19} />
                    <span>More</span>
                </button>
            </nav>

            {/* More Navigation Bottom Sheet */}
            {showMoreSheet && (
                <div className="quick-add-backdrop" onClick={() => setShowMoreSheet(false)}>
                    <div className="quick-add-sheet" onClick={e => e.stopPropagation()}>
                        <div className="quick-add-header">
                            <button type="button" className="icon-circle-btn" onClick={() => setShowMoreSheet(false)}>
                                <X size={18} />
                            </button>
                            <h3>All Modules</h3>
                            <div style={{ width: 42 }} />
                        </div>
                        <div className="more-drawer-grid">
                            <NavLink to="/stats" className={({ isActive }) => `more-drawer-item ${isActive ? 'active' : ''}`}>
                                <BarChart3 size={22} />
                                <span>Stats</span>
                            </NavLink>
                            <NavLink to="/journal" className={({ isActive }) => `more-drawer-item ${isActive ? 'active' : ''}`}>
                                <BookOpen size={22} />
                                <span>Journal</span>
                            </NavLink>
                            <NavLink to="/skills" className={({ isActive }) => `more-drawer-item ${isActive ? 'active' : ''}`}>
                                <Layers size={22} />
                                <span>Skills</span>
                            </NavLink>
                            <NavLink to="/ideas" className={({ isActive }) => `more-drawer-item ${isActive ? 'active' : ''}`}>
                                <Lightbulb size={22} />
                                <span>Ideas</span>
                            </NavLink>
                            <NavLink to="/rewards" className={({ isActive }) => `more-drawer-item ${isActive ? 'active' : ''}`}>
                                <Gift size={22} />
                                <span>Rewards</span>
                            </NavLink>
                            <NavLink to="/notes" className={({ isActive }) => `more-drawer-item ${isActive ? 'active' : ''}`}>
                                <FileText size={22} />
                                <span>Notes</span>
                            </NavLink>
                        </div>
                    </div>
                </div>
            )}

            <QuickAddTaskModal isOpen={showQuickAdd} onClose={() => setShowQuickAdd(false)} />
            <DailyCheckInModal />

            <Toaster
                position="top-center"
                toastOptions={{
                    style: {
                        background: 'var(--bg-card-solid)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-primary)',
                        borderRadius: '999px',
                        padding: '10px 18px',
                        fontSize: '0.85rem',
                        fontFamily: 'Plus Jakarta Sans, Inter, sans-serif',
                        boxShadow: 'var(--shadow-md)',
                    },
                }}
            />
        </div>
    );
}
