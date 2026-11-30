const supabase = require('../services/supabase.service');

// Helper to filter by date
const buildDateQuery = (query, date_from, date_to) => {
  if (date_from) query = query.gte('install_at', date_from);
  if (date_to) query = query.lte('install_at', date_to);
  return query;
};

// @desc    Get analytics overview
// @route   GET /api/analytics/overview
const getOverview = async (req, res) => {
  try {
    const { date_from, date_to, app_id } = req.query;

    let query = supabase.from('app_installs').select('utm_campaign', { count: 'exact' });
    if (app_id) query = query.eq('app_id', app_id);
    query = buildDateQuery(query, date_from, date_to);

    const { data: installs, count, error } = await query;
    if (error) throw error;

    const total_installs = count;

    // Calculate organic vs campaign
    // An install is organic if utm_campaign is null or empty
    let campaign_installs = 0;
    installs.forEach(install => {
      if (install.utm_campaign) campaign_installs++;
    });

    const organic_installs = total_installs - campaign_installs;

    // Get total apps
    const { count: appsCount, error: appsError } = await supabase
      .from('apps')
      .select('*', { count: 'exact', head: true });

    if (appsError) throw appsError;

    res.status(200).json({
      success: true,
      data: {
        total_installs,
        total_apps: appsCount,
        campaign_installs,
        organic_installs
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Get daily installs
// @route   GET /api/analytics/daily
const getDaily = async (req, res) => {
  try {
    const { date_from, date_to, app_id } = req.query;

    let query = supabase.from('app_installs').select('install_at');
    if (app_id) query = query.eq('app_id', app_id);
    query = buildDateQuery(query, date_from, date_to);

    const { data, error } = await query;
    if (error) throw error;

    // Aggregate by day in Node (Server-side)
    const dailyMap = {};
    data.forEach(install => {
      // Format as YYYY-MM-DD
      const date = new Date(install.install_at).toISOString().split('T')[0];
      dailyMap[date] = (dailyMap[date] || 0) + 1;
    });

    // Convert to array sorted by date
    const result = Object.keys(dailyMap).sort().map(date => ({
      date,
      installs: dailyMap[date]
    }));

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Get installs by source
// @route   GET /api/analytics/sources
const getSources = async (req, res) => {
  try {
    const { date_from, date_to, app_id } = req.query;

    let query = supabase.from('app_installs').select('utm_source');
    if (app_id) query = query.eq('app_id', app_id);
    query = buildDateQuery(query, date_from, date_to);

    const { data, error } = await query;
    if (error) throw error;

    const sourceMap = {};
    data.forEach(install => {
      const source = install.utm_source || 'Organic';
      sourceMap[source] = (sourceMap[source] || 0) + 1;
    });

    const result = Object.keys(sourceMap).map(name => ({
      name,
      value: sourceMap[name]
    })).sort((a, b) => b.value - a.value);

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Get detailed install reports
// @route   GET /api/analytics/reports
const getInstallReports = async (req, res) => {
  try {
    const { date_from, date_to, app_id } = req.query;

    let query = supabase.from('app_installs').select('app_id, utm_source, app_version_code, install_at');
    if (app_id) query = query.eq('app_id', app_id);
    query = buildDateQuery(query, date_from, date_to);

    const { data, error } = await query;
    if (error) throw error;

    // Aggregate in Node (Server-side)
    // Key format: appId|date|versionCode|source
    const reportMap = {};
    data.forEach(install => {
      const date = install.install_at ? new Date(install.install_at).toISOString().split('T')[0] : 'Unknown';
      const source = install.utm_source || 'Organic';
      const version = install.app_version_code || 'Unknown';
      const aId = install.app_id || 'Unknown';

      const key = `${aId}|${date}|${version}|${source}`;
      if (!reportMap[key]) {
        reportMap[key] = {
          app_id: aId,
          date,
          version_code: version,
          source,
          installs: 0
        };
      }
      reportMap[key].installs++;
    });

    const result = Object.values(reportMap).sort((a, b) => b.date.localeCompare(a.date) || b.installs - a.installs);

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

module.exports = {
  getOverview,
  getDaily,
  getSources,
  getInstallReports
};
