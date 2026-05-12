import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SidebarLayout } from './components/layout/SidebarLayout';
import { useStore } from './store';

import { Settings } from './pages/Settings';
import { Recipients } from './pages/Recipients';
import { Templates } from './pages/Templates';
import { CreateEntry } from './pages/CreateEntry';
import { Editor } from './pages/Editor';
import { Dashboard } from './pages/Dashboard';
import { CalendarView } from './pages/Calendar';
import { ArchiveExport } from './pages/ArchiveExport';

function App() {
  const loadInitialData = useStore(state => state.loadInitialData);
  const isLoading = useStore(state => state.isLoading);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading Archive...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SidebarLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="calendar" element={<CalendarView />} />
          <Route path="create" element={<CreateEntry />} />
          <Route path="editor" element={<Editor />} />
          <Route path="templates" element={<Templates />} />
          <Route path="recipients" element={<Recipients />} />
          <Route path="archive" element={<ArchiveExport />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
