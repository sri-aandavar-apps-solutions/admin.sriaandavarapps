const supabase = require('../services/supabase.service');
const { validate: isUuid } = require('uuid');

// Helper to parse UTM from referrer
const parseReferrer = (referrerString) => {
  const result = {};
  if (!referrerString) return result;
  
  try {
    // Some referrers are url encoded, decode first just in case
    const decoded = decodeURIComponent(referrerString);
    const params = new URLSearchParams(decoded);
    
    if (params.has('utm_source')) result.utm_source = params.get('utm_source');
    if (params.has('utm_medium')) result.utm_medium = params.get('utm_medium');
    if (params.has('utm_campaign')) result.utm_campaign = params.get('utm_campaign');
    if (params.has('utm_content')) result.utm_content = params.get('utm_content');
    if (params.has('utm_term')) result.utm_term = params.get('utm_term');
  } catch (e) {
    // Malformed referrer, ignore parsing
  }
  
  return result;
};

// @desc    Track app installation
// @route   POST /api/v1/install
const trackInstall = async (req, res) => {
  try {
    const { 
      app_id, 
      install_id, 
      referrer, 
      app_version_code,
      app_version_name,
      language, 
      device_info,
      device_id,
      install_at
    } = req.body;

    // 1. Validation
    if (!app_id) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'app_id is required' } });
    }
    if (!install_id) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'install_id is required' } });
    }

    // 2. Check if App exists and is active
    const { data: appData, error: appError } = await supabase
      .from('apps')
      .select('is_active')
      .eq('app_id', app_id)
      .single();

    if (appError || !appData) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'App not found' } });
    }

    if (!appData.is_active) {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'App is not active' } });
    }

    // 3. Referrer Parsing
    const parsedUtm = parseReferrer(referrer);
    
    const utm_source = req.body.utm_source || parsedUtm.utm_source || null;
    const utm_medium = req.body.utm_medium || parsedUtm.utm_medium || null;
    const utm_campaign = req.body.utm_campaign || parsedUtm.utm_campaign || null;

    // Validate dates
    let installDate = install_at ? new Date(install_at) : new Date();
    
    if (isNaN(installDate.getTime())) {
      installDate = new Date(); // fallback if malformed
    }

    // 4. Store in database
    const { data, error } = await supabase
      .from('app_installs')
      .insert([{
        app_id,
        install_id,
        referrer,
        utm_source,
        utm_medium,
        utm_campaign,
        app_version_code,
        app_version_name,
        language,
        device_info,
        device_id,
        install_at: installDate
      }])
      .select()
      .single();

    if (error) {
      // 5. Handle duplicate installation safely
      if (error.code === '23505') { // postgres unique violation
        return res.status(200).json({ 
          success: true, 
          message: 'Installation already tracked', 
          duplicate: true 
        });
      }
      throw error; 
    }

    // Success response
    res.status(201).json({ success: true, data });

  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

module.exports = {
  trackInstall
};
