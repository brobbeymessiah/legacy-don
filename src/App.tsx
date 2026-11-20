import { Navigate, Route, Routes } from 'react-router-dom';
import { LegacyGivingPage } from './pages/LegacyGivingPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/legacy-50/give" replace />} />
      <Route path="/legacy-50/give" element={<LegacyGivingPage />} />
      <Route path="/legacy-50/give/donor" element={<LegacyGivingPage donor />} />
      <Route path="*" element={<main><h1>Page not found</h1><a href="/">Return to Legacy at 50 giving</a></main>} />
    </Routes>
  );
}
