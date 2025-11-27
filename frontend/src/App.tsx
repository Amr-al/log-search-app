import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LogTailViewer from './components/LogTailViewer';
import LogSearchPage from './pages/LogSearchPage';

function App() {
  const handleNavigate = (path: string) => {
    window.location.href = path;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/tail" element={<LogTailViewer />} />
        <Route path="/search" element={<LogSearchPage />} />
        <Route path="*" element={<HomePage onNavigate={handleNavigate} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;