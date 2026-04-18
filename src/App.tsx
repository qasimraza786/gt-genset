import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { GensetProvider } from "@/contexts/GensetContext";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Auth from "./pages/Auth.tsx";
import Index from "./pages/Index.tsx";
import Reports from "./pages/Reports.tsx";
import ReportViewer from "./pages/ReportViewer.tsx";
import ReportCompare from "./pages/ReportCompare.tsx";
import AssetDeepDive from "./pages/AssetDeepDive.tsx";
import Alarms from "./pages/Alarms.tsx";
import Maintenance from "./pages/Maintenance.tsx";
import SettingsPage from "./pages/SettingsPage.tsx";
import AdminTenants from "./pages/AdminTenants.tsx";
import AdminDevices from "./pages/AdminDevices.tsx";
import AdminScheduledReports from "./pages/AdminScheduledReports.tsx";
import RemoteControlPage from "./pages/RemoteControlPage.tsx";
import BulkControlPage from "./pages/BulkControlPage.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const protect = (el: JSX.Element) => <ProtectedRoute>{el}</ProtectedRoute>;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CurrencyProvider>
        <GensetProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/auth" element={<Auth />} />
                <Route path="/" element={protect(<Index />)} />
                <Route path="/reports" element={protect(<Reports />)} />
                <Route path="/reports/compare" element={protect(<ReportCompare />)} />
                <Route path="/reports/asset/:id" element={protect(<AssetDeepDive />)} />
                <Route path="/reports/:reportType" element={protect(<ReportViewer />)} />
                <Route path="/alarms" element={protect(<Alarms />)} />
                <Route path="/maintenance" element={protect(<Maintenance />)} />
                <Route path="/settings" element={protect(<SettingsPage />)} />
                <Route path="/admin/tenants" element={protect(<AdminTenants />)} />
                <Route path="/admin/devices" element={protect(<AdminDevices />)} />
                <Route path="/admin/scheduled-reports" element={protect(<AdminScheduledReports />)} />
                <Route path="/asset/:id/control" element={protect(<RemoteControlPage />)} />
                <Route path="/control/bulk" element={protect(<BulkControlPage />)} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </GensetProvider>
      </CurrencyProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
