import { useState } from 'react';
import { downloadAttendanceCsv, downloadRevenueCsv } from '../../api';
import toast from 'react-hot-toast';

export default function Reports() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  const handleDownload = async (type) => {
    try {
      const apiCall = type === 'attendance' ? downloadAttendanceCsv : downloadRevenueCsv;
      const res = await apiCall(year, month);
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-${year}-${month}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Download started');
    } catch (err) {
      console.error(err);
      toast.error('Failed to download report');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports 📄</h1>
          <p className="page-subtitle">Download monthly CSV reports for accounting and records</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 500 }}>
        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Year</label>
            <input type="number" className="form-input" value={year} onChange={e => setYear(e.target.value)} />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Month</label>
            <select className="form-input" value={month} onChange={e => setMonth(e.target.value)}>
              {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button className="btn btn-outline" style={{ justifyContent: 'space-between', padding: 16 }} onClick={() => handleDownload('attendance')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 24 }}>📋</span>
              <span style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Attendance Report</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Total meals consumed per student</div>
              </span>
            </span>
            <span>⬇️</span>
          </button>

          <button className="btn btn-outline" style={{ justifyContent: 'space-between', padding: 16 }} onClick={() => handleDownload('revenue')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 24 }}>💰</span>
              <span style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Revenue Report</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Payment status and transaction IDs</div>
              </span>
            </span>
            <span>⬇️</span>
          </button>
        </div>
      </div>
    </div>
  );
}
