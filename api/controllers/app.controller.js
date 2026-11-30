const supabase = require('../services/supabase.service');

// @desc    Get all apps
// @route   GET /api/apps
const getApps = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('apps')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Get single app
// @route   GET /api/apps/:id
const getApp = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('apps')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'App not found' } });
      }
      throw error;
    }

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Create new app
// @route   POST /api/apps
const createApp = async (req, res) => {
  try {
    const { app_id, app_name, package_name, app_icon, is_active } = req.body;
    
    // Basic validation
    if (!app_id || !app_name || !package_name) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'app_id, app_name, and package_name are required' } });
    }

    const { data, error } = await supabase
      .from('apps')
      .insert([{ app_id, app_name, package_name, app_icon, is_active }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // unique violation
        return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'App with this app_id or package_name already exists' } });
      }
      throw error;
    }

    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Update app
// @route   PUT /api/apps/:id
const updateApp = async (req, res) => {
  try {
    const { id } = req.params;
    const { app_name, package_name, app_icon, is_active } = req.body;

    const { data, error } = await supabase
      .from('apps')
      .update({ app_name, package_name, app_icon, is_active, updated_at: new Date() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

// @desc    Delete app
// @route   DELETE /api/apps/:id
const deleteApp = async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabase
      .from('apps')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'DATABASE_ERROR', message: error.message } });
  }
};

module.exports = {
  getApps,
  getApp,
  createApp,
  updateApp,
  deleteApp
};
