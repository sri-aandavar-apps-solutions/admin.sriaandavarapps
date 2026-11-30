import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Smartphone, Megaphone, Activity, Settings, FileText } from 'lucide-react';

const AdminLayout = () => {
  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
          <h1 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--primary)' }}>InstallTracker</h1>
        </div>
        
        <nav style={{ padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NavLink 
            to="/" 
            style={({isActive}) => ({
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
              borderRadius: 'var(--radius-md)', color: isActive ? 'var(--primary)' : 'var(--text-main)',
              backgroundColor: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              fontWeight: isActive ? '600' : '500',
              transition: 'var(--transition)'
            })}
          >
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          
          <NavLink 
            to="/apps" 
            style={({isActive}) => ({
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
              borderRadius: 'var(--radius-md)', color: isActive ? 'var(--primary)' : 'var(--text-main)',
              backgroundColor: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              fontWeight: isActive ? '600' : '500',
              transition: 'var(--transition)'
            })}
          >
            <Smartphone size={20} /> Apps
          </NavLink>
          
          <NavLink 
            to="/campaigns" 
            style={({isActive}) => ({
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
              borderRadius: 'var(--radius-md)', color: isActive ? 'var(--primary)' : 'var(--text-main)',
              backgroundColor: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              fontWeight: isActive ? '600' : '500',
              transition: 'var(--transition)'
            })}
          >
            <Megaphone size={20} /> Campaigns
          </NavLink>

          <NavLink 
            to="/analytics" 
            style={({isActive}) => ({
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
              borderRadius: 'var(--radius-md)', color: isActive ? 'var(--primary)' : 'var(--text-main)',
              backgroundColor: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              fontWeight: isActive ? '600' : '500',
              transition: 'var(--transition)'
            })}
          >
            <Activity size={20} /> Analytics
          </NavLink>

          <NavLink 
            to="/reports" 
            style={({isActive}) => ({
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
              borderRadius: 'var(--radius-md)', color: isActive ? 'var(--primary)' : 'var(--text-main)',
              backgroundColor: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              fontWeight: isActive ? '600' : '500',
              transition: 'var(--transition)'
            })}
          >
            <FileText size={20} /> Install Reports
          </NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
