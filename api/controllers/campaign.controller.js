const supabase = require('../services/supabase.service');

// @desc    Get all campaigns
// @route   GET /api/campaigns
const getCampaigns = async (req, res) => {
  try {
    let query = supabase.from('campaigns').select('*');

    // Support filters
    const { app_id, source, medium, campaign_name } = req.query;

    if (app_id) query = query.eq('app_id', app_id);
    if (source) query = query.eq('source', source);
    if (medium) query = query.eq('medium', medium);
    if (campaign_name) query = query.eq('campaign_name', campaign_name);

    // Note: Date range filters can be added here if req.query.start_date / end_date are provided

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Get single campaign
// @route   GET /api/campaigns/:id
const getCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('campaigns')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Campaign not found' } });
      }
      throw error;
    }

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Create new campaign
// @route   POST /api/campaigns                                                   ZZZZzZZZZ
const createCampaign = async (req, res) => {
  try {
    const { app_id, campaign_name, source, medium, content, term, is_active } = req.body;

    if (!app_id || !campaign_name) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'app_id and campaign_name are required' } });
    }

    // Verify if app exists
    const { data: appData, error: appError } = await supabase
      .from('apps')
      .select('package_name')
      .eq('app_id', app_id)
      .single();

    if (appError || !appData) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'App not found' } });
    }

    // Generate campaign_url
    // https://play.google.com/store/apps/details?id=PACKAGE_NAME&referrer=ENCODED_REFERRER
    const referrerParams = new URLSearchParams();
    if (source) referrerParams.append('utm_source', source);
    if (medium) referrerParams.append('utm_medium', medium);
    if (campaign_name) referrerParams.append('utm_campaign', campaign_name);
    if (content) referrerParams.append('utm_content', content);
    if (term) referrerParams.append('utm_term', term);

    const encodedReferrer = encodeURIComponent(referrerParams.toString());
    const campaign_url = `https://play.google.com/store/apps/details?id=${appData.package_name}&referrer=${encodedReferrer}`;

    const { data, error } = await supabase
      .from('campaigns')
      .insert([{ app_id, campaign_name, source, medium, content, term, campaign_url, is_active }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // unique violation
        return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'Similar campaign already exists' } });
      }
      throw error;
    }

    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
const updateCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { campaign_name, source, medium, content, term, is_active } = req.body;

    // To regenerate URL, we would need the app package name again, or we can assume updates to these fields are rare.
    // Let's just update the provided fields for now, or you could implement URL regeneration.

    const { data, error } = await supabase
      .from('campaigns')
      .update({ campaign_name, source, medium, content, term, is_active, updated_at: new Date() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Delete campaign
// @route   DELETE /api/campaigns/:id
const deleteCampaign = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

module.exports = {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign
};
