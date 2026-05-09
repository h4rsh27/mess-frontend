import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  approveMess,
  getAllMesses,
  getAllOwners,
  getAllUsers,
  getPlatformStats,
  setUserActive,
} from '../../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [messes, setMesses] = useState([]);
  const [owners, setOwners] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, messesRes, ownersRes, usersRes] = await Promise.all([
        getPlatformStats(),
        getAllMesses(),
        getAllOwners(),
        getAllUsers(),
      ]);
      setStats(statsRes.data.data);
      setMesses(messesRes.data.data || []);
      setOwners(ownersRes.data.data || []);
      setUsers(usersRes.data.data || []);
    } catch {
      toast.error('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveMess = async (messId, approve) => {
    try {
      await approveMess(messId, approve);
      toast.success(approve ? 'Mess approved.' : 'Mess suspended.');
      loadData();
    } catch {
      toast.error('Unable to update mess status.');
    }
  };

  const handleUserActive = async (userId, active) => {
    try {
      await setUserActive(userId, active);
      toast.success(active ? 'User restored.' : 'User blocked.');
      loadData();
    } catch {
      toast.error('Unable to update user status.');
    }
  };

  if (loading) {
    return <div className="loading-center"><div className="spinner" /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Admin</h1>
          <p className="page-subtitle">Manage mess approvals, review accounts, and block misuse centrally.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">M</div>
          <div>
            <div className="stat-value">{stats?.totalMesses || 0}</div>
            <div className="stat-label">Total Messes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">U</div>
          <div>
            <div className="stat-value">{stats?.totalUsers || 0}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 24 }}>
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Mess approvals</h2>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Mess</th>
                  <th>Owner</th>
                  <th>Location</th>
                  <th>Monthly Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {messes.map((mess) => (
                  <tr key={mess.id}>
                    <td>{mess.name}</td>
                    <td>{mess.ownerName}</td>
                    <td>{mess.location}</td>
                    <td>Rs {Number(mess.monthlyPrice).toLocaleString()}</td>
                    <td>{mess.isApproved ? 'ACTIVE' : 'PENDING'}</td>
                    <td>
                      <button
                        className={`btn btn-sm ${mess.isApproved ? 'btn-danger' : 'btn-success'}`}
                        onClick={() => handleApproveMess(mess.id, !mess.isApproved)}
                      >
                        {mess.isApproved ? 'Suspend' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Owners</h2>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {owners.map((owner) => (
                  <tr key={owner.id}>
                    <td>{owner.name}</td>
                    <td>{owner.email}</td>
                    <td>{owner.phone || '--'}</td>
                    <td>{new Date(owner.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>User safety controls</h2>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Mess</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account.id}>
                    <td>{account.name}</td>
                    <td>{account.role}</td>
                    <td>{account.email}</td>
                    <td>{account.messId || '--'}</td>
                    <td>{account.isActive ? 'ACTIVE' : 'BLOCKED'}</td>
                    <td>
                      <button
                        className={`btn btn-sm ${account.isActive ? 'btn-danger' : 'btn-success'}`}
                        onClick={() => handleUserActive(account.id, !account.isActive)}
                      >
                        {account.isActive ? 'Block' : 'Unblock'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
