import { useState, useEffect, useCallback } from 'react';
import { CheckSquare, Check, X, Plus, Calendar as CalendarIcon, GripVertical } from 'lucide-react';
import { getTodosForDate, addTodo, toggleTodo, deleteTodo } from '../../lib/store';

export default function Checklist({ date }) {
    const [tab, setTab] = useState('all');
    const [todos, setTodos] = useState([]);
    const [newTitle, setNewTitle] = useState('');
    const [newDeadline, setNewDeadline] = useState('');
    const [showDeadline, setShowDeadline] = useState(false);

    const loadTodos = useCallback(() => {
        setTodos(getTodosForDate(date, null));
    }, [date]);

    useEffect(() => {
        loadTodos();
        window.addEventListener('planner-data-updated', loadTodos);
        return () => window.removeEventListener('planner-data-updated', loadTodos);
    }, [loadTodos]);

    function handleAdd() {
        if (!newTitle.trim()) return;
        const category = tab === 'work' ? 'work' : 'personal';
        addTodo({
            title: newTitle.trim(),
            category,
            date,
            deadline: newDeadline || null,
        });
        setNewTitle('');
        setNewDeadline('');
        setShowDeadline(false);
        loadTodos();
        window.dispatchEvent(new CustomEvent('planner-data-updated'));
    }

    function handleToggle(id) {
        toggleTodo(id);
        loadTodos();
        window.dispatchEvent(new CustomEvent('planner-data-updated'));
    }

    function handleDelete(id) {
        deleteTodo(id);
        loadTodos();
        window.dispatchEvent(new CustomEvent('planner-data-updated'));
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter') handleAdd();
    }

    function formatDeadline(deadline) {
        if (!deadline) return null;
        const d = new Date(deadline);
        const today = new Date(date);
        const diff = Math.floor((d - today) / (1000 * 60 * 60 * 24));
        if (diff < 0) return { text: 'Overdue', className: 'overdue' };
        if (diff === 0) return { text: 'Today', className: 'overdue' };
        if (diff === 1) return { text: 'Tomorrow', className: '' };
        return { text: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), className: '' };
    }

    function handleDragStart(e, todo) {
        e.dataTransfer.setData('text/plain', todo.title);
        e.dataTransfer.effectAllowed = 'copy';
    }

    function isPersistent(todo) {
        return todo.date !== date && !todo.completed;
    }

    const todoCount = todos.filter(t => !t.completed).length;
    const doneCount = todos.filter(t => t.completed).length;

    const filteredTodos = todos.filter(t => {
        if (tab === 'todo') return !t.completed;
        if (tab === 'done') return t.completed;
        if (tab === 'work') return t.category === 'work';
        if (tab === 'personal') return t.category === 'personal';
        return true;
    });

    const tabs = [
        { id: 'all', label: 'All', count: todos.length },
        { id: 'todo', label: 'To Do', count: todoCount },
        { id: 'done', label: 'Done', count: doneCount },
        { id: 'personal', label: 'Personal', count: todos.filter(t => t.category === 'personal').length },
    ];

    return (
        <div className="card">
            <div className="card-header">
                <div className="card-title">
                    <CheckSquare />
                    Today&apos;s Tasks
                </div>
                <button
                    type="button"
                    className="btn btn-sm"
                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}
                    onClick={() => window.dispatchEvent(new CustomEvent('open-quick-add'))}
                >
                    <Plus size={13} /> New
                </button>
            </div>

            <div className="status-pills-row">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        type="button"
                        className={`status-pill-btn ${tab === t.id ? 'active' : ''}`}
                        onClick={() => setTab(t.id)}
                    >
                        <span className="status-pill-count">{t.count}</span>
                        <span>{t.label}</span>
                    </button>
                ))}
            </div>

            <div>
                {filteredTodos.map(todo => {
                    const dl = formatDeadline(todo.deadline);
                    const persistent = isPersistent(todo);
                    return (
                        <div
                            key={todo.id}
                            className="checklist-item"
                            draggable
                            onDragStart={e => handleDragStart(e, todo)}
                            style={{ cursor: 'grab' }}
                        >
                            <GripVertical size={12} style={{ color: 'var(--text-tertiary)', opacity: 0.4, flexShrink: 0 }} />
                            <button
                                className={`checkbox ${todo.completed ? 'checked' : ''}`}
                                onClick={() => handleToggle(todo.id)}
                            >
                                {todo.completed && <Check />}
                            </button>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                    <span className={`checklist-text ${todo.completed ? 'completed' : ''}`}>
                                        {todo.title}
                                    </span>
                                    {todo.priority === 'high' && (
                                        <span style={{
                                            fontSize: '0.62rem',
                                            fontWeight: 700,
                                            padding: '2px 7px',
                                            borderRadius: 999,
                                            background: 'rgba(239, 68, 68, 0.12)',
                                            color: '#dc2626',
                                        }}>
                                            High
                                        </span>
                                    )}
                                </div>
                                {persistent && (
                                    <span style={{ fontSize: '0.62rem', color: 'var(--accent-warning)' }}>
                                        carried over
                                    </span>
                                )}
                            </div>
                            {dl && (
                                <span className={`checklist-deadline ${dl.className}`}>{dl.text}</span>
                            )}
                            <button className="btn-icon checklist-delete" onClick={() => handleDelete(todo.id)}>
                                <X size={14} />
                            </button>
                        </div>
                    );
                })}

                {filteredTodos.length === 0 && (
                    <div className="empty-state">
                        <p>No tasks in this view. Add one below.</p>
                    </div>
                )}
            </div>

            <div className="add-todo-row">
                <input
                    className="input"
                    placeholder="Quick add a task..."
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <button
                    className="btn-icon"
                    onClick={() => setShowDeadline(!showDeadline)}
                    title="Set deadline"
                    style={showDeadline ? { color: 'var(--accent-primary)' } : {}}
                >
                    <CalendarIcon size={16} />
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleAdd}>
                    <Plus size={14} /> Add
                </button>
            </div>
            {showDeadline && (
                <div style={{ marginTop: '6px' }}>
                    <input
                        className="input"
                        type="date"
                        value={newDeadline}
                        onChange={e => setNewDeadline(e.target.value)}
                        style={{ maxWidth: '200px' }}
                    />
                </div>
            )}
        </div>
    );
}
