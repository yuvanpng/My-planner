import { useState } from 'react';
import { format } from 'date-fns';
import { X, Check, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { addTodo, upsertScheduleEntry } from '../../lib/store';
import toast from 'react-hot-toast';

export default function QuickAddTaskModal({ isOpen, onClose, defaultDate }) {
    const todayStr = defaultDate || format(new Date(), 'yyyy-MM-dd');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(todayStr);
    const [timeSlot, setTimeSlot] = useState('');
    const [priority, setPriority] = useState('medium');
    const [category, setCategory] = useState('personal');

    if (!isOpen) return null;

    function handleSubmit(e) {
        if (e) e.preventDefault();
        if (!title.trim()) {
            toast.error('Please enter a task title');
            return;
        }

        addTodo({
            title: title.trim(),
            description: description.trim(),
            category,
            priority,
            date: date || todayStr,
            deadline: date || null,
        });

        if (timeSlot) {
            const hour = timeSlot.split(':')[0].padStart(2, '0') + ':00';
            upsertScheduleEntry(date || todayStr, hour, title.trim());
        }

        window.dispatchEvent(new CustomEvent('planner-data-updated'));
        toast.success('Task created');
        setTitle('');
        setDescription('');
        setTimeSlot('');
        setPriority('medium');
        onClose();
    }

    return (
        <div className="quick-add-backdrop" onClick={onClose}>
            <form className="quick-add-sheet" onClick={e => e.stopPropagation()} onSubmit={handleSubmit}>
                <div className="quick-add-header">
                    <button type="button" className="icon-circle-btn" onClick={onClose} aria-label="Close">
                        <X size={18} />
                    </button>
                    <h3>Add New Task</h3>
                    <button type="submit" className="icon-circle-btn dark" aria-label="Save task">
                        <Check size={18} />
                    </button>
                </div>

                <div className="quick-add-field">
                    <label className="quick-add-label">Task Title</label>
                    <input
                        type="text"
                        className="quick-add-input"
                        placeholder="Finish landing page design..."
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        autoFocus
                    />
                </div>

                <div className="quick-add-field">
                    <label className="quick-add-label">Description</label>
                    <textarea
                        className="quick-add-input"
                        rows={3}
                        placeholder="Add notes or context for this task..."
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        style={{ resize: 'none' }}
                    />
                </div>

                <div className="quick-add-field">
                    <label className="quick-add-label">Due Date &amp; Time</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <CalendarIcon size={15} style={{ position: 'absolute', left: 14, color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
                            <input
                                type="date"
                                className="quick-add-input"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                                style={{ paddingLeft: 38 }}
                            />
                        </div>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <Clock size={15} style={{ position: 'absolute', left: 14, color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
                            <input
                                type="time"
                                className="quick-add-input"
                                value={timeSlot}
                                onChange={e => setTimeSlot(e.target.value)}
                                style={{ paddingLeft: 38 }}
                            />
                        </div>
                    </div>
                </div>

                <div className="quick-add-field">
                    <label className="quick-add-label">Priority</label>
                    <div className="priority-pills">
                        {['low', 'medium', 'high'].map(p => (
                            <button
                                key={p}
                                type="button"
                                className={`priority-pill ${p} ${priority === p ? 'active' : ''}`}
                                onClick={() => setPriority(p)}
                            >
                                {p.charAt(0).toUpperCase() + p.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="quick-add-field">
                    <label className="quick-add-label">Category</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                        {['personal', 'work', 'study', 'health'].map(cat => (
                            <button
                                key={cat}
                                type="button"
                                className={`checklist-tab ${category === cat ? 'active' : ''}`}
                                style={{
                                    padding: '9px 6px',
                                    textAlign: 'center',
                                    background: category === cat ? undefined : 'var(--bg-input)',
                                    border: '1px solid var(--border-primary)',
                                    color: category === cat ? undefined : 'var(--text-secondary)',
                                }}
                                onClick={() => setCategory(cat)}
                            >
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                <button type="submit" className="quick-add-submit">
                    Create Task
                </button>
            </form>
        </div>
    );
}
