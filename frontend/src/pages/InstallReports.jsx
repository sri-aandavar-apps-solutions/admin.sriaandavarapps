import { useState, useEffect } from 'react';
import { Download, Search, Filter } from 'lucide-react';
import { analyticsService, appService } from '../services/api';

const InstallReports = () => {
  const [reports, setReports] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [selectedApp, setSelectedApp] = useState('');
  const [dateFilter, setDateFilter] = useState('7days');
  const [selectedVersion, setSelectedVersion] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [appsRes] = await Promise.all([appService.getApps()]);
      setApps(appsRes.data || []);
      
      if (!selectedApp && appsRes.data?.length > 0) {
        setSelectedApp(appsRes.data[0].app_id);
        return; 
      }
      
      if (!selectedApp) {
        setReports([]);
        setLoading(false);
        return;
      }

      let dateFrom = '';
      let dateTo = '';
      const today = new Date();
      
      if (dateFilter === 'today') {
        dateFrom = new Date(today.setHours(0,0,0,0)).toISOString();
        dateTo = new Date(new Date().setHours(23,59,59,999)).toISOString();
      } else if (dateFilter === 'yesterday') {
        const yesterday = new Date(new Date().setDate(today.getDate() - 1));
        dateFrom = new Date(yesterday.setHours(0,0,0,0)).toISOString();
        dateTo = new Date(yesterday.setHours(23,59,59,999)).toISOString();
      } else if (dateFilter === '7days') {
        dateFrom = new Date(new Date().setDate(today.getDate() - 7)).toISOString();
      } else if (dateFilter === '30days') {
        dateFrom = new Date(new Date().setDate(today.getDate() - 30)).toISOString();
      }

      const reportsRes = await analyticsService.getInstallReports(selectedApp, dateFrom, dateTo);
      setReports(reportsRes.data || []);
      setSelectedVersion('all'); // Reset version filter when app/date changes
    } catch (err) {
      setError('Failed to load install reports.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, [selectedApp, dateFilter]);

  // Extract unique version codes
  const uniqueVersions = Array.from(new Set(reports.map(r => r.version_code))).sort();

  // 1. Filter by version and search term
  const filteredBase = reports.filter(r => 
    (selectedVersion === 'all' || r.version_code === selectedVersion) &&
    r.source.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 2. Aggregate by source
  const aggregatedReports = [];
  const sourceMap = {};
  
  filteredBase.forEach(r => {
    if (!sourceMap[r.source]) {
      sourceMap[r.source] = { source: r.source, installs: 0 };
    }
    sourceMap[r.source].installs += r.installs;
  });
  
  aggregatedReports.push(...Object.values(sourceMap).sort((a, b) => b.installs - a.installs));

  const getAppName = (appId) => {
    const app = apps.find(a => a.app_id === appId);
    return app ? app.app_name : appId;
  };

  const exportCSV = () => {
    if (aggregatedReports.length === 0) return;
    
    const headers = ['S.No', 'Source / Medium', 'Install Count'];
    const csvContent = [
      headers.join(','),
      ...aggregatedReports.map((r, idx) => `${idx + 1},"${r.source}",${r.installs}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `install_reports_${selectedApp}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Install Reports</h1>
          <p className="text-muted mt-2">Aggregated install count by source and medium.</p>
        </div>
        <button className="btn-secondary" onClick={exportCSV} disabled={aggregatedReports.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search by source..." 
              style={{ paddingLeft: '38px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} className="text-muted" />
              <select 
                className="form-input" 
                value={selectedApp} 
                onChange={(e) => setSelectedApp(e.target.value)}
                style={{ width: '200px' }}
              >
                <option value="" disabled>Select Application</option>
                {apps.map(app => (
                  <option key={app.id} value={app.app_id}>{app.app_name}</option>
                ))}
              </select>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select 
                className="form-input" 
                value={selectedVersion} 
                onChange={(e) => setSelectedVersion(e.target.value)}
                style={{ width: '150px' }}
              >
                <option value="all">All Versions</option>
                {uniqueVersions.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select 
                className="form-input" 
                value={dateFilter} 
                onChange={(e) => setDateFilter(e.target.value)}
                style={{ width: '150px' }}
              >
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Generating report data...
          </div>
        ) : !selectedApp ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Please select an application from the dropdown to view its install reports.
          </div>
        ) : (
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>S.No</th>
                  <th>Source / Medium</th>
                  <th style={{ textAlign: 'right', paddingRight: '32px' }}>Install Count</th>
                </tr>
              </thead>
              <tbody>
                {aggregatedReports.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No install data found for the selected criteria.
                    </td>
                  </tr>
                ) : (
                  aggregatedReports.map((report, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: '500', color: 'var(--text-muted)' }}>
                        {idx + 1}
                      </td>
                      <td>
                        <span style={{ 
                          padding: '6px 12px', 
                          borderRadius: '6px', 
                          fontSize: '0.875rem', 
                          backgroundColor: '#F3F4F6',
                          border: '1px solid var(--border)',
                          fontWeight: '600',
                          color: 'var(--text-main)'
                        }}>
                          {report.source}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', paddingRight: '32px' }}>
                        <span style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '1.125rem' }}>
                          {report.installs.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstallReports;
