import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { GensetProvider } from "@/contexts/GensetContext";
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

const App = () => (
  <QueryClientProvider client={queryClient}>
    <CurrencyProvider>
    <GensetProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/compare" element={<ReportCompare />} />
            <Route path="/reports/asset/:id" element={<AssetDeepDive />} />
            <Route path="/reports/:reportType" element={<ReportViewer />} />
            <Route path="/alarms" element={<Alarms />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/admin/tenants" element={<AdminTenants />} />
            <Route path="/admin/devices" element={<AdminDevices />} />
            <Route path="/admin/scheduled-reports" element={<AdminScheduledReports />} />
            <Route path="/asset/:id/control" element={<RemoteControlPage />} />
            <Route path="/control/bulk" element={<BulkControlPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </GensetProvider>
    </CurrencyProvider>
  </QueryClientProvider>
);

export default App;
