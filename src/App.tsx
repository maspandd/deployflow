import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Home } from './pages/Home';
import { ProjectDetails } from './pages/ProjectDetails';

import { useEffect } from 'react';
import { useStore } from './store/useStore';

function App() {
  const fetchAllData = useStore(state => state.fetchAllData);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/project/:id" element={<ProjectDetails />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
