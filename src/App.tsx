import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SplashScreen } from './components/SplashScreen';
import { AuthScreen } from './components/AuthScreen';
import { BlockedMerchantScreen } from './components/BlockedMerchantScreen';
import { AppShell } from './components/AppShell';
import { TermsModal } from './components/TermsModal';

import { HomePage } from './pages/HomePage';
import { TodayPage } from './pages/TodayPage';
import { AlertsPage } from './pages/AlertsPage';
import { SearchPage } from './pages/SearchPage';
import { MerchantsPage } from './pages/MerchantsPage';
import { InventoryPage } from './pages/InventoryPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { CustomersPage } from './pages/CustomersPage';
import { OwnerPage } from './pages/OwnerPage';
import { FraudDetectorPage } from './pages/FraudDetectorPage';
import { ChatPage } from './pages/ChatPage';
import { GoodsSourcesPage, TasksPage } from './pages/TasksSourcesPage';
import { BranchesPage, TransportPlanPage } from './pages/BranchesTransportPage';
import { ServicesPage } from './pages/ServicesPage';
import { AdditionalMarketsPage, EmergencyPage, TravelPage } from './pages/MarketsTravelEmergencyPage';
import { InquiriesPage, PromotionsPage } from './pages/InquiriesPromotionsPage';
import { ExcelHubPage, GuidancePage } from './pages/GuidanceExcelPage';

const AppRouter: React.FC = () => {
  const { user, route, setRoute } = useApp();
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (user.isBlocked && user.role !== 'owner') {
    return <BlockedMerchantScreen />;
  }

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'today':
        return <TodayPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'search':
        return <SearchPage />;
      case 'merchants':
        return <MerchantsPage mode="all" />;
      case 'distinguished':
        return <MerchantsPage mode="distinguished" />;
      case 'preferences':
        return <MerchantsPage mode="preferences" />;
      case 'inventory':
        return <InventoryPage />;
      case 'transactions':
        return <TransactionsPage statementMode={false} />;
      case 'statement':
        return <TransactionsPage statementMode={true} />;
      case 'customers':
        return <CustomersPage />;
      case 'owner':
        return <OwnerPage />;
      case 'fraud_detector':
        return <FraudDetectorPage />;
      case 'chat':
        return <ChatPage />;
      case 'tasks':
        return <TasksPage />;
      case 'sources':
        return <GoodsSourcesPage />;
      case 'branches':
        return <BranchesPage />;
      case 'transport_plan':
        return <TransportPlanPage />;
      case 'services':
        return <ServicesPage />;
      case 'markets':
        return <AdditionalMarketsPage />;
      case 'travel':
        return <TravelPage />;
      case 'emergency':
        return <EmergencyPage />;
      case 'inquiries':
        return <InquiriesPage />;
      case 'promotions':
        return <PromotionsPage />;
      case 'guidance':
        return <GuidancePage />;
      case 'excel_hub':
        return <ExcelHubPage />;
      case 'terms':
        return (
          <>
            <HomePage />
            <TermsModal open={true} onClose={() => setRoute('home')} />
          </>
        );
      default:
        return <HomePage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
