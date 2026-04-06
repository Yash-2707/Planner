import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MainLayout from '@/components/layout/MainLayout';
import LoginPage from '@/pages/LoginPage';
import StyleGuide from '@/pages/StyleGuide';


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

import DailyPage from '@/pages/DailyPage';
import WeeklyPage from '@/pages/WeeklyPage';
import MonthlyPage from '@/pages/MonthlyPage';
import TaskBoardPage from '@/pages/TaskBoardPage';
import AnalyticsPage from '@/pages/AnalyticsPage';
import RitualsPage from '@/pages/RitualsPage';
import InboxPage from '@/pages/InboxPage';

function App() {

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Navigate to="/daily" replace />} />
            <Route path="daily" element={<DailyPage />} />
            <Route path="weekly" element={<WeeklyPage />} />
            <Route path="monthly" element={<MonthlyPage />} />
            <Route path="tasks" element={<TaskBoardPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="rituals" element={<RitualsPage />} />
            <Route path="inbox" element={<InboxPage />} />
            <Route path="styleguide" element={<StyleGuide />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
