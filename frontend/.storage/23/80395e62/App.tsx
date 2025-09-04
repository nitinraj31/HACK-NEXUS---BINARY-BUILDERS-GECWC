import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/UserManagement';
import RoomManagement from './pages/RoomManagement';
import FinancialSystem from './pages/FinancialSystem';
import ComplaintSystem from './pages/ComplaintSystem';
import SecuritySystem from './pages/SecuritySystem';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/rooms" element={<RoomManagement />} />
          <Route path="/finance" element={<FinancialSystem />} />
          <Route path="/complaints" element={<ComplaintSystem />} />
          <Route path="/security" element={<SecuritySystem />} />
          <Route path="/mess" element={<Dashboard />} />
          <Route path="/health" element={<Dashboard />} />
          <Route path="/services" element={<Dashboard />} />
          <Route path="/analytics" element={<Dashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;