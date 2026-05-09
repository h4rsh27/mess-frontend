import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { approveStudent, getStudents } from '../../api';

export default function StudentManager() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadStudents = () => {
    setLoading(true);
    getStudents()
      .then((response) => setStudents(response.data.data || []))
      .catch((error) => {
        if (error.response?.status === 404) {
          toast.error('Please set up your mess profile first from the dashboard.');
        } else {
          toast.error('Failed to load students.');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleApproval = async (studentId, approve) => {
    try {
      await approveStudent(studentId, approve);
      toast.success(approve ? 'Student approved.' : 'Student rejected.');
      loadStudents();
    } catch {
      toast.error('Action failed.');
    }
  };

  if (loading) {
    return <div className="loading-center"><div className="spinner" /></div>;
  }

  const pending = students.filter((student) => student.approvalStatus === 'PENDING');
  const approved = students.filter((student) => student.approvalStatus === 'APPROVED');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Management</h1>
          <p className="page-subtitle">Approve requests and track each student’s subscription and food preference.</p>
        </div>
      </div>

      {pending.length > 0 && (
        <div className="card" style={{ marginBottom: 24, border: '1px solid var(--warning)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--warning)' }}>
            Pending Approvals ({pending.length})
          </h2>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Plan</th>
                  <th>Preference</th>
                  <th>Joined Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((student) => (
                  <tr key={student.id}>
                    <td style={{ fontWeight: 600 }}>{student.name}</td>
                    <td>{student.email}</td>
                    <td><span className="badge badge-partial">{student.planType}</span></td>
                    <td><span className="badge badge-info">{student.subscriptionPreference || 'VEG'}</span></td>
                    <td>{new Date(student.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleApproval(student.id, true)}>Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleApproval(student.id, false)}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Enrolled Students ({approved.length})</h2>
        {approved.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No approved students yet.</p>
        ) : (
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Preference</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {approved.map((student) => (
                  <tr key={student.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.phone || '--'}</td>
                    <td><span className="badge badge-purple">{student.planType}</span></td>
                    <td><span className="badge badge-info">{student.subscriptionPreference || 'VEG'}</span></td>
                    <td><span className="badge badge-approved">APPROVED</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
