import { Briefcase } from 'lucide-react';
import './App.css';

function App() {
  return (
    <main className="placeholder-container">
      <div className="placeholder-card">
        <div className="placeholder-header">
          <span className="placeholder-icon">
            <Briefcase size={24} />
          </span>
          <div>
            <h1>CareerTrack</h1>
            <p className="placeholder-subtitle">Job Application &amp; Placement Tracker</p>
          </div>
        </div>
        <p className="placeholder-description">
          Phase 1 environment initialized. Frontend and backend scaffolding are ready for Phase 2
          development.
        </p>
      </div>
    </main>
  );
}

export default App;
