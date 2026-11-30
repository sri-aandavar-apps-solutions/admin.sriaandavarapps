import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Search, ExternalLink, Edit, Trash2, AlertTriangle } from 'lucide-react';
import { appService } from '../services/api';
import AddAppModal from '../components/AddAppModal';

const Apps = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [deletingApp, setDeletingApp] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');

  const fetchApps = async () => {
    try {
      setLoading(true);
      const res = await appService.getApps();
      setApps(res.data || []);
    } catch (err) {
      setError('Failed to load applications. Make sure the backend is running and database is connected.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const filteredApps = apps.filter(app => 
    app.app_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    app.app_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.package_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (app) => {
    setEditingApp(app);
  };

  const confirmDelete = async () => {
    if (!deletingApp) return;
    setDeleteLoading(true);
    try {
      await appService.deleteApp(deletingApp.id);
      setDeletingApp(null);
      fetchApps();
    } catch (err) {
      alert(err.message || 'Failed to delete app');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Applications</h1>
          <p className="text-muted mt-2">Manage your Play Store applications and tracking settings.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} /> Add App
        </button>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search apps..." 
              style={{ paddingLeft: '38px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div style={{ padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading applications...
          </div>
        ) : (
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>App Name</th>
                  <th>App ID</th>
                  <th>Package Name</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No applications found. Click "Add App" to create one.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map(app => (
                    <tr key={app.id}>
                      <td style={{ fontWeight: '500' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {app.app_icon ? (
                            <img src={app.app_icon} alt={app.app_name} style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(79, 70, 229, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>
                              {app.app_name.charAt(0)}
                            </div>
                          )}
                          {app.app_name}
                        </div>
                      </td>
                      <td style={{ fontFamily: 'monospace' }}>{app.app_id}</td>
                      <td>{app.package_name}</td>
                      <td>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '999px', 
                          fontSize: '0.75rem', 
                          fontWeight: '600',
                          backgroundColor: app.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)',
                          color: app.is_active ? 'var(--secondary)' : 'var(--text-muted)'
                        }}>
                          {app.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{new Date(app.created_at).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <button style={{ color: 'var(--primary)', padding: '4px' }} title="Edit App" onClick={() => handleEdit(app)}>
                            <Edit size={18} />
                          </button>
                          <button style={{ color: 'var(--error)', padding: '4px' }} title="Delete App" onClick={() => setDeletingApp(app)}>
                            <Trash2 size={18} />
                          </button>
                          {app.play_store_url && (
                            <a href={app.play_store_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', padding: '4px', display: 'flex' }} title="View on Play Store">
                              <ExternalLink size={18} />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(isModalOpen || editingApp) && (
        <AddAppModal 
          initialData={editingApp}
          onClose={() => {
            setIsModalOpen(false);
            setEditingApp(null);
          }} 
          onSuccess={() => {
            setIsModalOpen(false);
            setEditingApp(null);
            fetchApps();
          }}
        />
      )}

      {deletingApp && createPortal(
        <div className="modal-overlay" onClick={() => !deleteLoading && setDeletingApp(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', color: 'var(--error)' }}>
              <AlertTriangle size={48} />
            </div>
            <h2 className="modal-title" style={{ marginBottom: '8px' }}>Delete Application</h2>
            <p className="text-muted" style={{ marginBottom: '24px' }}>
              Are you sure you want to delete <strong>{deletingApp.app_name}</strong>? This action cannot be undone and will permanently remove all associated campaigns and installation data.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button className="btn-secondary" onClick={() => setDeletingApp(null)} disabled={deleteLoading}>
                Cancel
              </button>
              <button 
                className="btn-primary" 
                style={{ backgroundColor: 'var(--error)' }} 
                onClick={confirmDelete} 
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting...' : 'Yes, Delete App'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Apps;
