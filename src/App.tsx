import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AppShell } from '@/layouts/AppShell';
import { MainPage } from '@/pages/MainPage';
import { RepositoryHubPage } from '@/pages/RepositoryHubPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { useAppStore } from '@/store/useAppStore';

function App() {
  const initializeData = useAppStore(s => s.initializeData);

  useEffect(() => {
    initializeData();
  }, [initializeData]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<Navigate to="/explorer" replace />} />
          <Route path="explorer" element={<MainPage />} />
          <Route path="repository" element={<RepositoryHubPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
