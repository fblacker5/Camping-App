import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ResultsPage from './pages/ResultsPage';
import CampgroundDetailPage from './pages/CampgroundDetailPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/results" element={<ResultsPage />} />
      <Route path="/campground/:id" element={<CampgroundDetailPage />} />
    </Routes>
  );
}
