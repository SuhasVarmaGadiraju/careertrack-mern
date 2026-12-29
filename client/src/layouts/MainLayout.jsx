import { useCallback, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Briefcase, Eye, Menu } from 'lucide-react';
import { Sidebar } from './Sidebar.jsx';
import { Toast } from '../components/ui/Toast.jsx';
import { Button } from '../components/ui/Button.jsx';

export function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        previewMode={previewMode}
        onTogglePreview={() => setPreviewMode((prev) => !prev)}
      />

      <div className="main-area">
        <header className="mobile-topbar">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={isSidebarOpen}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <Link to="/" className="brand-link" style={{ color: 'var(--color-text-primary)' }}>
            <span className="brand-mark">
              <Briefcase size={16} aria-hidden="true" />
            </span>
            <span>CareerTrack</span>
          </Link>
          <div style={{ width: 40 }} aria-hidden="true" />
        </header>

        <main className="main-content" tabIndex={-1}>
          {previewMode && (
            <div className="preview-banner" role="status">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={16} aria-hidden="true" />
                <strong>Development Preview Mode:</strong> Displaying synthetic sample records (not
                saved to MongoDB).
              </span>
              <Button size="sm" variant="secondary" onClick={() => setPreviewMode(false)}>
                Return to Live Data
              </Button>
            </div>
          )}

          <Outlet context={{ showToast, previewMode, setPreviewMode }} />
        </main>
      </div>

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
