const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const appService = {
  getApps: async () => {
    const res = await fetch(`${API_URL}/apps`);
    if (!res.ok) throw new Error('Failed to fetch apps');
    return res.json();
  },
  
  createApp: async (appData) => {
    const res = await fetch(`${API_URL}/apps`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(appData),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error?.message || 'Failed to create app');
    }
    return data;
  },

  updateApp: async (id, appData) => {
    const res = await fetch(`${API_URL}/apps/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(appData),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error?.message || 'Failed to update app');
    }
    return data;
  },

  deleteApp: async (id) => {
    const res = await fetch(`${API_URL}/apps/${id}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data?.error?.message || 'Failed to delete app');
    }
    return data;
  }
};

export const campaignService = {
  getCampaigns: async (appId = '') => {
    const url = appId ? `${API_URL}/campaigns?app_id=${appId}` : `${API_URL}/campaigns`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch campaigns');
    return data;
  }
};

export const analyticsService = {
  getOverview: async (appId = '') => {
    const url = appId ? `${API_URL}/analytics/overview?app_id=${appId}` : `${API_URL}/analytics/overview`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch overview');
    return data;
  },
  
  getDaily: async (appId = '') => {
    const url = appId ? `${API_URL}/analytics/daily?app_id=${appId}` : `${API_URL}/analytics/daily`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch daily analytics');
    return data;
  },
  
  getSources: async (appId = '') => {
    const url = appId ? `${API_URL}/analytics/sources?app_id=${appId}` : `${API_URL}/analytics/sources`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch source analytics');
    return data;
  },

  getInstallReports: async (appId = '', dateFrom = '', dateTo = '') => {
    const params = new URLSearchParams();
    if (appId) params.append('app_id', appId);
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);
    
    const url = `${API_URL}/analytics/reports?${params.toString()}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || 'Failed to fetch install reports');
    return data;
  }
};
