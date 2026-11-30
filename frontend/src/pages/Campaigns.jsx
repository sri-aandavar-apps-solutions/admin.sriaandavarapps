import { useState, useEffect } from 'react';
import { Plus, Search, Link as LinkIcon, ExternalLink } from 'lucide-react';
import { campaignService, appService } from '../services/api';

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState('');

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [campaignsRes, appsRes] = await Promise.all([
        campaignService.getCampaigns(selectedApp),
        appService.getApps()
      ]);
      setCampaigns(campaignsRes.data || []);
      setApps(appsRes.data || []);
    } catch (err) {
      setError('Failed to load campaigns.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, [selectedApp]);

  const filteredCampaigns = campaigns.filter(c => 
    c.campaign_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.source && c.source.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getAppName = (appId) => {
    const app = apps.find(a => a.app_id === appId);
    return app ? app.app_name : appId;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('URL copied to clipboard!');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Campaigns</h1>
          <p className="text-muted mt-2">Manage marketing campaigns and generate tracking URLs.</p>
        </div>
        <button className="btn-primary">
          <Plus size={20} /> Create Campaign
        </button>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search campaigns..." 
              style={{ paddingLeft: '38px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div style={{ width: '250px' }}>
            <select 
              className="form-input" 
              value={selectedApp} 
              onChange={(e) => setSelectedApp(e.target.value)}
            >
              <option value="">All Applications</option>
              {apps.map(app => (
                <option key={app.id} value={app.app_id}>{app.app_name}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div style={{ padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading campaigns...
          </div>
        ) : (
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Campaign Name</th>
                  <th>App</th>
                  <th>Source</th>
                  <th>Medium</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No campaigns found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredCampaigns.map(campaign => (
                    <tr key={campaign.id}>
                      <td style={{ fontWeight: '500' }}>{campaign.campaign_name}</td>
                      <td>{getAppName(campaign.app_id)}</td>
                      <td>
                        <span style={{ 
                          padding: '4px 8px', 
                          borderRadius: '6px', 
                          fontSize: '0.75rem', 
                          backgroundColor: '#F3F4F6',
                          border: '1px solid var(--border)'
                        }}>
                          {campaign.source || 'N/A'}
                        </span>
                      </td>
                      <td>{campaign.medium || 'N/A'}</td>
                      <td>{new Date(campaign.created_at).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            style={{ color: 'var(--primary)', padding: '4px' }} 
                            title="Copy URL"
                            onClick={() => copyToClipboard(campaign.campaign_url)}
                          >
                            <LinkIcon size={18} />
                          </button>
                          <a 
                            href={campaign.campaign_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ color: 'var(--text-muted)', padding: '4px' }} 
                            title="Test Link"
                          >
                            <ExternalLink size={18} />
                          </a>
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
    </div>
  );
};

export default Campaigns;
