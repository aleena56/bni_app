import React, { useEffect, useState } from 'react';
import { Users, CreditCard, Search, Trash2, Edit, Plus, Info } from 'lucide-react';

function Dashboard() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState({ totalMembers: 0, totalPayment: 0 });

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        toa: '',
        payment: '',
        mode: 'UPI'
    });
    const [formLoading, setFormLoading] = useState(false);

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/members');
            const data = await res.json();
            setMembers(data);
            calculateStats(data);
        } catch (err) {
            console.error("Failed to fetch members", err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const totalMembers = data.length;
        const totalPayment = data.reduce((acc, curr) => acc + (parseFloat(curr.payment) || 0), 0);
        setStats({ totalMembers, totalPayment });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this member?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/members/${id}`, { method: 'DELETE' });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to delete');
            }

            const newMembers = members.filter(m => m.id !== id);
            setMembers(newMembers);
            calculateStats(newMembers);
        } catch (err) {
            console.error(err);
            alert(`Failed to delete member: ${err.message}`);
        }
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        setFormLoading(true);

        // Basic validation
        if (!formData.name || !formData.payment) {
            alert('Name and Payment are required!');
            setFormLoading(false);
            return;
        }

        try {
            const res = await fetch('http://localhost:5000/api/members', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error('Failed to add member');

            // Success
            await fetchMembers();
            setShowModal(false);
            setFormData({ name: '', toa: '', payment: '', mode: 'UPI' }); // Reset form
        } catch (err) {
            console.error(err);
            alert('Error adding member');
        } finally {
            setFormLoading(false);
        }
    };

    const filteredMembers = members.filter(member =>
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.toa?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container">
            <header className="page-header">
                <div>
                    <h2>Dashboard</h2>
                    <p className="subtitle">Overview of member activity</p>
                </div>
                <div className="search-bar">
                    <Search size={18} color="var(--text-light)" />
                    <input
                        type="text"
                        placeholder="Search members..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </header>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card blue">
                    <div className="icon-bg">
                        <Users size={24} color="white" />
                    </div>
                    <div>
                        <h3>{stats.totalMembers}</h3>
                        <p>Total Members</p>
                    </div>
                </div>

                <div className="stat-card purple">
                    <div className="icon-bg">
                        <CreditCard size={24} color="white" />
                    </div>
                    <div>
                        <h3>₹{stats.totalPayment.toLocaleString()}</h3>
                        <p>Total Payments</p>
                    </div>
                </div>
            </div>

            {/* Members Table */}
            <div className="card">
                <div className="card-header">
                    <h3>Recent Members</h3>
                    <div className="actions">
                        <button className="btn-primary" onClick={() => setShowModal(true)}>
                            <Plus size={18} style={{ marginRight: '6px' }} />
                            Add Member
                        </button>
                        <button className="btn-secondary" onClick={fetchMembers}>Refresh</button>
                    </div>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>TOA</th>
                                <th>Payment</th>
                                <th>Mode</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="text-center">Loading...</td></tr>
                            ) : filteredMembers.length === 0 ? (
                                <tr><td colSpan="6" className="text-center">No members found</td></tr>
                            ) : (
                                filteredMembers.map(member => (
                                    <tr key={member.id}>
                                        <td>
                                            <div className="member-name">{member.name}</div>
                                        </td>
                                        <td>{member.toa || '-'}</td>
                                        <td className="font-mono">₹{member.payment?.toLocaleString()}</td>
                                        <td>
                                            <span className="badge">{member.mode || 'Unknown'}</span>
                                        </td>
                                        <td>{new Date(member.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <button className="action-btn delete" onClick={() => handleDelete(member.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Manual Entry Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Add New Member</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleAddMember}>
                            <div className="form-group">
                                <label>Member Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Enter full name"
                                    required
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Time of Arrival</label>
                                    <input
                                        type="text"
                                        value={formData.toa}
                                        onChange={e => setFormData({ ...formData, toa: e.target.value })}
                                        placeholder="e.g. 9:00 AM"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Payment Amount (₹) *</label>
                                    <input
                                        type="number"
                                        value={formData.payment}
                                        onChange={e => setFormData({ ...formData, payment: e.target.value })}
                                        placeholder="0"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Payment Mode *</label>
                                <select
                                    value={formData.mode}
                                    onChange={e => setFormData({ ...formData, mode: e.target.value })}
                                >
                                    <option value="UPI">UPI</option>
                                    <option value="Cash">Cash</option>
                                    <option value="Card">Card</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                </select>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={formLoading}>
                                    {formLoading ? 'Adding...' : 'Add Member'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        /* ... Existing styles ... */
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }
        .subtitle {
          color: var(--text-light);
          font-size: 0.9rem;
        }
        .search-bar {
          display: flex;
          align-items: center;
          background: white;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          gap: 0.5rem;
          width: 300px;
        }
        .search-bar input {
          border: none;
          outline: none;
          width: 100%;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        .stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        .stat-card h3 {
          font-size: 1.5rem;
          margin-bottom: 0.25rem;
        }
        .stat-card p {
          color: var(--text-light);
          font-size: 0.9rem;
          margin: 0;
        }
        .icon-bg {
          padding: 1rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .blue .icon-bg { background: var(--primary); }
        .purple .icon-bg { background: var(--secondary); }

        /* Updated Card Header with Actions */
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }
        .actions {
            display: flex;
            gap: 10px;
        }
        .btn-primary {
            display: flex;
            align-items: center;
        }

        .text-center { text-align: center; color: var(--text-light); }
        .member-name { font-weight: 500; }
        .font-mono { font-family: monospace; font-size: 0.95rem; }
        .badge {
          background: #edf2f7;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
          color: var(--text-light);
        }
        .action-btn {
          padding: 0.4rem;
          border: 1px solid #e2e8f0;
          background: white;
          color: var(--text-light);
        }
        .action-btn:hover {
          background: #f7fafc;
          color: var(--text);
        }
        .action-btn.delete:hover {
          background: #fff5f5;
          color: var(--danger);
          border-color: #feb2b2;
        }

        /* Modal Styles */
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            backdrop-filter: blur(2px);
        }
        .modal-content {
            background: white;
            padding: 2rem;
            border-radius: 16px;
            width: 450px;
            max-width: 90%;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            animation: slideUp 0.3s ease;
        }
        @keyframes slideUp {
            from { transform: translateY(20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
        }
        .close-btn {
            background: none;
            border: none;
            font-size: 1.5rem;
            color: var(--text-light);
            cursor: pointer;
        }
        .form-group {
            margin-bottom: 1rem;
        }
        .form-row {
            display: flex;
            gap: 1rem;
        }
        .form-row .form-group {
            flex: 1;
        }
        .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            color: var(--text);
            font-weight: 500;
            font-size: 0.9rem;
        }
        .form-group input, .form-group select {
            width: 100%;
            padding: 0.75rem;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            font-size: 1rem;
            box-sizing: border-box; /* Important for padding */
        }
        .form-group input:focus, .form-group select:focus {
            border-color: var(--primary);
            outline: none;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        .modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 1rem;
            margin-top: 2rem;
        }
      `}</style>
        </div>
    );
}

export default Dashboard;
