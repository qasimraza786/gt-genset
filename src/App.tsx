import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { GensetProvider } from "@/contexts/GensetContext";
import { AuthProvider } from "@/contexts/AuthContext";
import RequireAuth from "@/components/RequireAuth";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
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

const protectedRoute = (el: JSX.Element) => <RequireAuth>{el}</RequireAuth>;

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
                <Route path="/" element={protectedRoute(<Index />)} />
                <Route path="/reports" element={protectedRoute(<Reports />)} />
                <Route path="/reports/compare" element={protectedRoute(<ReportCompare />)} />
                <Route path="/reports/asset/:id" element={protectedRoute(<AssetDeepDive />)} />
                <Route path="/reports/:reportType" element={protectedRoute(<ReportViewer />)} />
                <Route path="/alarms" element={protectedRoute(<Alarms />)} />
                <Route path="/maintenance" element={protectedRoute(<Maintenance />)} />
                <Route path="/settings" element={protectedRoute(<SettingsPage />)} />
                <Route path="/admin/tenants" element={protectedRoute(<AdminTenants />)} />
                <Route path="/admin/devices" element={protectedRoute(<AdminDevices />)} />
                <Route path="/admin/scheduled-reports" element={protectedRoute(<AdminScheduledReports />)} />
                <Route path="/asset/:id/control" element={protectedRoute(<RemoteControlPage />)} />
                <Route path="/control/bulk" element={protectedRoute(<BulkControlPage />)} />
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
