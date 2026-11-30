-- ==========================================
-- Supabase Schema for Install Analytics
-- ==========================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------
-- 1. Apps Table
-- ------------------------------------------
CREATE TABLE public.apps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id TEXT UNIQUE NOT NULL,
    app_name TEXT NOT NULL,
    package_name TEXT UNIQUE NOT NULL,
    app_icon TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------
-- 2. Campaigns Table
-- ------------------------------------------
CREATE TABLE public.campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id TEXT NOT NULL REFERENCES public.apps(app_id) ON DELETE CASCADE,
    campaign_name TEXT NOT NULL,
    source TEXT,
    medium TEXT,
    content TEXT,
    term TEXT,
    campaign_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- Prevent exact duplicate campaigns for the same app
    UNIQUE(app_id, campaign_name, source, medium)
);

-- ------------------------------------------
-- 3. App Installs Table
-- ------------------------------------------
CREATE TABLE public.app_installs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id TEXT NOT NULL REFERENCES public.apps(app_id) ON DELETE CASCADE,
    install_id TEXT NOT NULL,
    referrer TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    app_version_code TEXT,
    app_version_name TEXT,
    language TEXT,
    install_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    device_info TEXT,
    device_id TEXT,
    -- Prevent duplicate installation records
    UNIQUE(app_id, install_id)
);

-- ------------------------------------------
-- Indexes for Performance
-- ------------------------------------------
CREATE INDEX idx_apps_app_id ON public.apps(app_id);
CREATE INDEX idx_campaigns_app_id ON public.campaigns(app_id);
CREATE INDEX idx_app_installs_app_id ON public.app_installs(app_id);
CREATE INDEX idx_app_installs_install_id ON public.app_installs(install_id);
CREATE INDEX idx_app_installs_utm_source ON public.app_installs(utm_source);
CREATE INDEX idx_app_installs_utm_campaign ON public.app_installs(utm_campaign);
CREATE INDEX idx_app_installs_created_at ON public.app_installs(created_at);

-- ------------------------------------------
-- Row Level Security (RLS)
-- ------------------------------------------
-- The backend uses the Service Role Key, which bypasses RLS.
-- We enable RLS on all tables to ensure they cannot be accessed directly by anon or authenticated users from client sides, unless explicitly allowed.
ALTER TABLE public.apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_installs ENABLE ROW LEVEL SECURITY;

-- Deny all access to anon and authenticated roles by default (since we don't define policies for them)
