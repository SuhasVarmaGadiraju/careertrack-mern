import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout.jsx';
import { LoadingSpinner } from './components/ui/LoadingSpinner.jsx';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage }))
);
const ApplicationsPage = lazy(() =>
  import('./pages/ApplicationsPage.jsx').then((m) => ({ default: m.ApplicationsPage }))
);
const AddApplicationPage = lazy(() =>
  import('./pages/AddApplicationPage.jsx').then((m) => ({ default: m.AddApplicationPage }))
);
const ApplicationDetailsPage = lazy(() =>
  import('./pages/ApplicationDetailsPage.jsx').then((m) => ({ default: m.ApplicationDetailsPage }))
);
const EditApplicationPage = lazy(() =>
  import('./pages/EditApplicationPage.jsx').then((m) => ({ default: m.EditApplicationPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.jsx').then((m) => ({ default: m.NotFoundPage }))
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/applications/new" element={<AddApplicationPage />} />
            <Route path="/applications/:id" element={<ApplicationDetailsPage />} />
            <Route path="/applications/:id/edit" element={<EditApplicationPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
