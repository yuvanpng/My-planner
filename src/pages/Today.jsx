import { useState } from 'react';
import { format, addDays, subDays, startOfWeek, isToday, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Schedule from '../components/Planner/Schedule';
import Checklist from '../components/Planner/Checklist';
import DailyHabits from '../components/Planner/DailyHabits';
import DailyGoals from '../components/Planner/DailyGoals';
import DeadlineAlerts from '../components/Planner/DeadlineAlerts';

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
}

export default function Today() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const navigate = useNavigate();
    const dateStr = format(currentDate, 'yyyy-MM-dd');

    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    return (
        <div>
            <DeadlineAlerts />

            {/* Hero Greeting Header */}
            <div className="today-hero-header">
                <div>
                    <div className="today-greeting-eyebrow">
                        {getGreeting()} • {format(currentDate, 'EEE, MMM d')}
                    </div>
                    <h2 className="hero-greeting-title">
                        Let&apos;s Make<br />Today Productive
                    </h2>
                </div>
                <div className="today-header-actions">
                    <button
                        type="button"
                        className="btn btn-sm"
                        style={{
                            background: 'var(--bg-card-solid)',
                            border: '1px solid var(--border-primary)',
                            color: 'var(--text-primary)',
                            boxShadow: 'var(--shadow-sm)',
                        }}
                        onClick={() => window.dispatchEvent(new CustomEvent('open-daily-checkin'))}
                        title="Quick Check-In"
                    >
                        <Sparkles size={14} /> Check-In
                    </button>
                    <button
                        type="button"
                        className="icon-circle-btn dark"
                        onClick={() => window.dispatchEvent(new CustomEvent('open-quick-add'))}
                        title="Add New Task"
                        aria-label="Add New Task"
                    >
                        <Plus size={18} />
                    </button>
                    <button
                        type="button"
                        className="icon-circle-btn"
                        onClick={() => navigate('/calendar')}
                        title="Open Calendar"
                        aria-label="Open Calendar"
                    >
                        <CalendarIcon size={17} />
                    </button>
                </div>
            </div>

            {/* Week Strip Date Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {format(currentDate, 'MMMM yyyy')}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {!isToday(currentDate) && (
                        <button className="date-today-btn" onClick={() => setCurrentDate(new Date())}>
                            Today
                        </button>
                    )}
                    <button
                        className="date-nav-btn"
                        onClick={() => setCurrentDate(subDays(currentDate, 7))}
                        aria-label="Previous week"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <button
                        className="date-nav-btn"
                        onClick={() => setCurrentDate(addDays(currentDate, 7))}
                        aria-label="Next week"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>

            <div className="week-strip-wrap">
                {weekDays.map(day => {
                    const active = isSameDay(day, currentDate);
                    return (
                        <button
                            key={day.toISOString()}
                            type="button"
                            className={`week-day-pill ${active ? 'active' : ''}`}
                            onClick={() => setCurrentDate(day)}
                        >
                            <span className="week-day-name">{format(day, 'EEE')}</span>
                            <span className="week-day-num">{format(day, 'd')}</span>
                        </button>
                    );
                })}
            </div>

            <div className="today-layout">
                <Schedule date={dateStr} />
                <div className="right-column">
                    <Checklist date={dateStr} />
                    <DailyHabits date={dateStr} />
                    <DailyGoals date={dateStr} />
                </div>
            </div>
        </div>
    );
}
