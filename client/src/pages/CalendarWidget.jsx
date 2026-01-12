import React, { useState, useEffect } from 'react';
import { startOfMonth, endOfMonth, eachDayOfInterval, getDay, format, isSameDay, setYear, setMonth } from 'date-fns';

function CalendarWidget() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedThursdays, setSelectedThursdays] = useState([]);
    const [weeklyAmount, setWeeklyAmount] = useState(1500);

    const getDaysInMonth = () => {
        const start = startOfMonth(selectedDate);
        const end = endOfMonth(selectedDate);
        return eachDayOfInterval({ start, end });
    };

    const getThursdays = (days) => {
        return days.filter(day => getDay(day) === 4); // 4 = Thursday
    };

    const days = getDaysInMonth();
    const thursdaysInMonth = getThursdays(days);
    const currentMonthName = format(selectedDate, 'MMMM yyyy');

    const toggleDate = (day) => {
        const exists = selectedThursdays.find(d => isSameDay(d, day));
        if (exists) {
            setSelectedThursdays(selectedThursdays.filter(d => !isSameDay(d, day)));
        } else {
            // Only allow Thursdays if replicating strict logic, 
            // but flexibility is often desired. 
            // Keeping strict thursday logic for now as per Python app.
            if (getDay(day) === 4) {
                setSelectedThursdays([...selectedThursdays, day].sort((a, b) => a - b));
            }
        }
    };

    const selectAllThursdays = () => {
        // Merge existing selected thursdays (if from other months) with this month's thursdays
        const newSelection = [...new Set([...selectedThursdays, ...thursdaysInMonth])].sort((a, b) => a - b);
        setSelectedThursdays(newSelection);
    };

    const clearSelection = () => setSelectedThursdays([]);

    // Calculations
    const totalAmount = selectedThursdays.length * weeklyAmount;

    return (
        <div className="container">
            <h2>Calendar & Payments</h2>
            <p className="subtitle">Calculate weekly payments based on Thursdays</p>

            <div className="calculator-controls card mt-4">
                <div className="control-group">
                    <label>Weekly Amount (₹)</label>
                    <input
                        type="number"
                        value={weeklyAmount}
                        onChange={(e) => setWeeklyAmount(Number(e.target.value))}
                    />
                </div>
                <div className="summary">
                    <div className="metric">
                        <span>Selected Days</span>
                        <strong>{selectedThursdays.length}</strong>
                    </div>
                    <div className="metric">
                        <span>Total Due Per Person</span>
                        <strong className="hl">₹{totalAmount.toLocaleString()}</strong>
                    </div>
                </div>
            </div>

            <div className="calendar-grid-container card mt-4">
                <div className="cal-header">
                    <button onClick={() => setSelectedDate(d => setMonth(d, d.getMonth() - 1))}>&lt;</button>
                    <h3>{currentMonthName}</h3>
                    <button onClick={() => setSelectedDate(d => setMonth(d, d.getMonth() + 1))}>&gt;</button>
                </div>

                <div className="cal-actions">
                    <button className="btn-secondary sm" onClick={selectAllThursdays}>Select All Thursdays</button>
                    <button className="btn-secondary sm" onClick={clearSelection}>Clear Selection</button>
                </div>

                <div className="month-grid">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="day-header">{d}</div>
                    ))}

                    {/* Padding for start of month */}
                    {Array(getDay(startOfMonth(selectedDate))).fill(null).map((_, i) => (
                        <div key={`pad-${i}`} className="day pad"></div>
                    ))}

                    {days.map(day => {
                        const isThursday = getDay(day) === 4;
                        const isSelected = selectedThursdays.find(d => isSameDay(d, day));
                        return (
                            <button
                                key={day.toISOString()}
                                className={`day ${isThursday ? 'thursday' : ''} ${isSelected ? 'selected' : ''}`}
                                onClick={() => toggleDate(day)}
                                disabled={!isThursday} // Disable non-thursdays
                            >
                                {format(day, 'd')}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="card mt-4">
                <h3>Selected Dates</h3>
                {selectedThursdays.length === 0 ? (
                    <p className="text-light">No dates selected</p>
                ) : (
                    <div className="chips">
                        {selectedThursdays.map(d => (
                            <span key={d.toISOString()} className="chip">
                                {format(d, 'MMM d, yyyy')}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
        .mt-4 { margin-top: 1.5rem; }
        .calculator-controls {
           display: flex;
           justify-content: space-between;
           align-items: center;
        }
        .control-group label {
          display: block;
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
          color: var(--text-light);
        }
        .summary {
           display: flex;
           gap: 2rem;
        }
        .metric {
           display: flex;
           flex-direction: column;
           align-items: flex-end;
        }
        .metric span { font-size: 0.8rem; color: var(--text-light); }
        .metric strong { font-size: 1.5rem; }
        .hl { color: var(--primary); }

        .cal-header {
           display: flex;
           justify-content: space-between;
           align-items: center;
           margin-bottom: 1rem;
        }
        .cal-actions {
           display: flex;
           gap: 1rem;
           margin-bottom: 1rem;
        }
        .sm { font-size: 0.8rem; padding: 0.4rem 0.8rem; }

        .month-grid {
           display: grid;
           grid-template-columns: repeat(7, 1fr);
           gap: 0.5rem;
        }
        .day-header {
           text-align: center;
           font-weight: 600;
           font-size: 0.9rem;
           color: var(--text-light);
        }
        .day {
           aspect-ratio: 1;
           display: flex;
           align-items: center;
           justify-content: center;
           border-radius: 8px;
           background: transparent;
           font-weight: 500;
        }
        .day:disabled { opacity: 0.3; cursor: not-allowed; }
        .day.thursday { border: 2px solid #fed7d7; color: #c53030; }
        .day.selected { background-color: var(--success); color: white; border-color: var(--success); }
        
        .chips {
           display: flex;
           flex-wrap: wrap;
           gap: 0.5rem;
        }
        .chip {
           background: #e2e8f0;
           padding: 0.25rem 0.75rem;
           border-radius: 16px;
           font-size: 0.9rem;
        }
      `}</style>
        </div>
    );
}

export default CalendarWidget;
