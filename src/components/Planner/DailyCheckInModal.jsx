import { useState, useEffect, useCallback } from 'react';
import { format, addDays } from 'date-fns';
import { Check, ArrowRight, Trash2, X, Sun, Moon, Sparkles, CheckCheck } from 'lucide-react';
import {
    getTodosForDate,
    toggleTodo,
    updateTodo,
    deleteTodo,
    getHabits,
    getHabitLogsForDate,
    toggleHabitLog,
} from '../../lib/store';
import toast from 'react-hot-toast';

function getPendingItemsForDate(targetDateStr) {
    const todos = getTodosForDate(targetDateStr).filter(t => !t.completed);
    const habits = getHabits();
    const habitLogs = getHabitLogsForDate(targetDateStr);
    const completedHabitIds = new Set(habitLogs.filter(l => l.completed).map(l => l.habit_id));
    const pendingHabits = habits.filter(h => !completedHabitIds.has(h.id));
    return { todos, pendingHabits };
}

export default function DailyCheckInModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [mode, setMode] = useState('night'); // 'morning' | 'night' | 'manual'
    const [reviewDateStr, setReviewDateStr] = useState(() => format(new Date(), 'yyyy-MM-dd'));
    const [todos, setTodos] = useState([]);
    const [habits, setHabits] = useState([]);

    const loadForDate = useCallback((targetDateStr) => {
        const { todos: t, pendingHabits: h } = getPendingItemsForDate(targetDateStr);
        setTodos(t);
        setHabits(h);
        setReviewDateStr(targetDateStr);
        return t.length + h.length;
    }, []);

    // Automatic Morning & Night Check-In on login/open (same day)
    useEffect(() => {
        const now = new Date();
        const hour = now.getHours();
        const todayStr = format(now, 'yyyy-MM-dd');

        if (hour < 14) {
            const seenKey = `checkin_seen_${todayStr}_morning`;
            if (!localStorage.getItem(seenKey)) {
                const count = loadForDate(todayStr);
                if (count > 0) {
                    setMode('morning');
                    setIsOpen(true);
                    localStorage.setItem(seenKey, '1');
                }
            }
        } else if (hour >= 20) {
            const seenKey = `checkin_seen_${todayStr}_night`;
            if (!localStorage.getItem(seenKey)) {
                const count = loadForDate(todayStr);
                if (count > 0) {
                    setMode('night');
                    setIsOpen(true);
                    localStorage.setItem(seenKey, '1');
                }
            }
        }
    }, [loadForDate]);

    // Manual trigger from Check-In button
    useEffect(() => {
        const handleManualOpen = () => {
            const todayStr = format(new Date(), 'yyyy-MM-dd');
            loadForDate(todayStr);
            setMode('manual');
            setIsOpen(true);
        };
        window.addEventListener('open-daily-checkin', handleManualOpen);
        return () => window.removeEventListener('open-daily-checkin', handleManualOpen);
    }, [loadForDate]);

    if (!isOpen) return null;

    const tomorrowStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');
    const totalLeft = todos.length + habits.length;

    function notifyUpdate() {
        window.dispatchEvent(new CustomEvent('planner-data-updated'));
    }

    function handleTaskDone(id) {
        toggleTodo(id);
        setTodos(prev => prev.filter(t => t.id !== id));
        notifyUpdate();
    }

    function handleTaskTomorrow(id) {
        updateTodo(id, { date: tomorrowStr });
        setTodos(prev => prev.filter(t => t.id !== id));
        notifyUpdate();
        toast.success('Moved to tomorrow');
    }

    function handleTaskRemove(id) {
        deleteTodo(id);
        setTodos(prev => prev.filter(t => t.id !== id));
        notifyUpdate();
    }

    function handleHabitDone(id) {
        toggleHabitLog(id, reviewDateStr);
        setHabits(prev => prev.filter(h => h.id !== id));
        notifyUpdate();
    }

    function handleHabitSkip(id) {
        setHabits(prev => prev.filter(h => h.id !== id));
    }

    function handleMarkAllDone() {
        todos.forEach(t => toggleTodo(t.id));
        habits.forEach(h => toggleHabitLog(h.id, reviewDateStr));
        setTodos([]);
        setHabits([]);
        notifyUpdate();
        toast.success('All items marked done!');
        setIsOpen(false);
    }

    function handleMoveAllTomorrow() {
        todos.forEach(t => updateTodo(t.id, { date: tomorrowStr }));
        setTodos([]);
        notifyUpdate();
        toast.success('All pending tasks moved to tomorrow');
        if (habits.length === 0) setIsOpen(false);
    }

    const headerTitle =
        mode === 'morning'
            ? 'Morning Check-In'
            : mode === 'night'
            ? 'Evening Check-In'
            : 'Quick Check-In';

    const headerSubtitle = `Quickly mark today's tasks & habits (${format(new Date(reviewDateStr + 'T00:00:00'), 'MMM d')})`;

    return (
        <div className="quick-add-backdrop" onClick={() => setIsOpen(false)}>
            <div className="quick-add-sheet checkin-sheet" onClick={e => e.stopPropagation()}>
                <div className="quick-add-header" style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="icon-circle-btn dark" style={{ width: 38, height: 38, cursor: 'default' }}>
                            {mode === 'morning' ? <Sun size={17} /> : mode === 'night' ? <Moon size={17} /> : <Sparkles size={17} />}
                        </div>
                        <div>
                            <h3 style={{ margin: 0 }}>{headerTitle}</h3>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{headerSubtitle}</div>
                        </div>
                    </div>
                    <button type="button" className="icon-circle-btn" onClick={() => setIsOpen(false)} aria-label="Close">
                        <X size={18} />
                    </button>
                </div>

                {totalLeft === 0 ? (
                    <div style={{ textAlign: 'center', padding: '28px 12px' }}>
                        <div style={{ fontSize: '2rem', marginBottom: 8 }}>✨</div>
                        <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 4 }}>All caught up!</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
                            No pending tasks or unlogged habits left to review.
                        </div>
                        <button type="button" className="quick-add-submit" onClick={() => setIsOpen(false)}>
                            Close
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Batch Quick Actions */}
                        <div className="checkin-batch-row">
                            <button type="button" className="checkin-batch-btn done" onClick={handleMarkAllDone}>
                                <CheckCheck size={14} /> Mark All Done ({totalLeft})
                            </button>
                            {todos.length > 0 && (
                                <button type="button" className="checkin-batch-btn tomorrow" onClick={handleMoveAllTomorrow}>
                                    <ArrowRight size={14} /> Move Tasks Tomorrow
                                </button>
                            )}
                        </div>

                        <div className="checkin-list">
                            {todos.length > 0 && (
                                <div className="checkin-section-label">Tasks ({todos.length})</div>
                            )}
                            {todos.map(todo => (
                                <div key={todo.id} className="checkin-item-card">
                                    <div className="checkin-item-title">{todo.title}</div>
                                    <div className="checkin-actions">
                                        <button
                                            type="button"
                                            className="checkin-pill done"
                                            onClick={() => handleTaskDone(todo.id)}
                                        >
                                            <Check size={13} /> Done
                                        </button>
                                        <button
                                            type="button"
                                            className="checkin-pill tomorrow"
                                            onClick={() => handleTaskTomorrow(todo.id)}
                                        >
                                            <ArrowRight size={13} /> Tomorrow
                                        </button>
                                        <button
                                            type="button"
                                            className="checkin-pill remove"
                                            onClick={() => handleTaskRemove(todo.id)}
                                            aria-label="Remove task"
                                        >
                                            <Trash2 size={13} /> Remove
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {habits.length > 0 && (
                                <div className="checkin-section-label" style={{ marginTop: todos.length > 0 ? 12 : 0 }}>
                                    Daily Habits ({habits.length})
                                </div>
                            )}
                            {habits.map(habit => (
                                <div key={habit.id} className="checkin-item-card">
                                    <div className="checkin-item-title">{habit.name}</div>
                                    <div className="checkin-actions">
                                        <button
                                            type="button"
                                            className="checkin-pill done"
                                            onClick={() => handleHabitDone(habit.id)}
                                        >
                                            <Check size={13} /> Done
                                        </button>
                                        <button
                                            type="button"
                                            className="checkin-pill tomorrow"
                                            onClick={() => handleHabitSkip(habit.id)}
                                        >
                                            Skip
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="quick-add-submit"
                            style={{ marginTop: 14 }}
                            onClick={() => setIsOpen(false)}
                        >
                            Done for Now
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
