import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { appService } from '../services/api';

const AddAppModal = ({ onClose, onSuccess, initialData }) => {
  const isEditing = !!initialData;
  const [formData, setFormData] = useState({
    app_id: initialData?.app_id || '',
    app_name: initialData?.app_name || '',
    package_name: initialData?.package_name || '',
    app_icon: initialData?.app_icon || '',
    is_active: initialData?.is_active ?? true
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (isEditing) {
        await appService.updateApp(initialData.id, formData);
      } else {
        await appService.createApp(formData);
      }
      onSuccess();
    } catch (err) {
      setError(err.message || (isEditing ? 'Failed to update app' : 'Failed to create app'));
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? 'Edit App' : 'Add New App'}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        
        {error && (
          <div style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--error)', padding: '12px', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">App ID</label>
            <input 
              type="text" 
              name="app_id" 
              className="form-input" 
              placeholder="e.g., tamil_calendar" 
              value={formData.app_id} 
              onChange={handleChange} 
              required 
            />
            <span className="text-muted" style={{fontSize: '0.75rem', marginTop: '4px', display: 'block'}}>Unique identifier used in API calls</span>
          </div>

          <div className="form-group">
            <label className="form-label">App Name</label>
            <input 
              type="text" 
              name="app_name" 
              className="form-input" 
              placeholder="e.g., Tamil Calendar 2026" 
              value={formData.app_name} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Package Name</label>
            <input 
              type="text" 
              name="package_name" 
              className="form-input" 
              placeholder="e.g., com.aandavar.tamilcalendar" 
              value={formData.package_name} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">App Icon URL</label>
            <input 
              type="url" 
              name="app_icon" 
              className="form-input" 
              placeholder="https://example.com/icon.png" 
              value={formData.app_icon} 
              onChange={handleChange} 
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input 
              type="checkbox" 
              id="is_active" 
              name="is_active" 
              checked={formData.is_active} 
              onChange={handleChange} 
              style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
            />
            <label htmlFor="is_active" className="form-label" style={{ marginBottom: 0 }}>Active</label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create App')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default AddAppModal;
