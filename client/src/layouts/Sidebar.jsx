import { useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Briefcase, FileText, LayoutDashboard, Plus, X } from 'lucide-react';

export function Sidebar({ isOpen, onClose, previewMode, onTogglePreview }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <Link to="/" className="brand-link" onClick={onClose}>
            <span className="brand-mark">
              <Briefcase size={18} aria-hidden="true" />
            </span>
            <span>CareerTrack</span>
          </Link>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} aria-hidden="true" />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/applications"
            end
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <FileText size={18} aria-hidden="true" />
            <span>Applications</span>
          </NavLink>

          <div className="sidebar-cta">
            <Link to="/applications/new" className="btn btn-primary btn-full" onClick={onClose}>
              <Plus size={16} aria-hidden="true" />
              <span>Add Application</span>
            </Link>
          </div>
        </nav>

        <div className="sidebar-footer">
          {import.meta.env.DEV && (
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-full"
              style={{ color: '#cbd5e1', justifyContent: 'flex-start', paddingLeft: 0 }}
              onClick={onTogglePreview}
            >
              {previewMode ? 'Exit Preview Data' : 'Preview Sample Data'}
            </button>
          )}
          <p>Placement Tracker</p>
        </div>
      </aside>
    </>
  );
}
