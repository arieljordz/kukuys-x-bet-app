import React from "react";
import { BrowserRouter, Routes, Route, Navigate  } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ToastContainer } from "react-toastify";
import { useTheme } from "./context/ThemeContext";

// Layout
import MainLayout from "./layouts/MainLayout";

// Pages
import LoginPage from "./pages/Login/LoginPage";
import RegisterPage from "./pages/Register/RegisterPage";
import Documentation from "./pages/PlaceBet/Documentation";
import PlaceBet from "./pages/PlaceBet/PlaceBet";
import BetHistoryPage from "./pages/BetHistory/BetHistoryPage";
import DepositFundsPage from "./pages/DepositFunds/DepositFundsPage";
import WithdrawFundsPage from "./pages/WithdrawFunds/WithdrawFundsPage";
import TransactionPage from "./pages/Transactions/TransactionPage";
import WalletLayout from "./pages/Wallet/WalletLayout";
import WalletOverview from "./pages/Wallet/WalletOverview";
import VerificationPage from "./pages/Verification/VerificationPage";
import ManageMatchesPage from "./pages/ManageMatches/ManageMatchesPage";
import PaymentAccountsPage from "./pages/PaymentAccounts/PaymentAccountsPage";
import UserPage from "./pages/Users/UserPage";
import MyAccount from "./pages/MyAccount/MyAccount";

const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;

function App() {
  const { darkMode } = useTheme();

  return (
    <GoogleOAuthProvider clientId={API_KEY}>
      <BrowserRouter>
        <Routes>
          {/* Login page without layout */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Pages with layout */}
          <Route element={<MainLayout />}>
            <Route path="/documentation" element={<Documentation />} />
            <Route path="/place-bet" element={<PlaceBet />} />
            <Route path="/bet-history" element={<BetHistoryPage />} />
            <Route path="/wallet" element={<WalletLayout />}>
              <Route index element={<WalletOverview />} />
              <Route path="deposit" element={<DepositFundsPage />} />
              <Route path="withdraw" element={<WithdrawFundsPage />} />
              <Route path="history" element={<TransactionPage />} />
            </Route>
            {/* Old addresses keep working */}
            <Route path="/deposit-funds" element={<Navigate to="/wallet/deposit" replace />} />
            <Route path="/withdraw-funds" element={<Navigate to="/wallet/withdraw" replace />} />
            <Route path="/transactions" element={<Navigate to="/wallet/history" replace />} />
            <Route path="/manage-verification" element={<VerificationPage />} />
            <Route path="/manage-matches" element={<ManageMatchesPage />} />
            <Route path="/payment-accounts" element={<PaymentAccountsPage />} />
            <Route path="/all-users" element={<UserPage />} />
            <Route path="/my-account" element={<MyAccount />} />
          </Route>
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={2500}
          theme={darkMode ? "dark" : "light"}
          newestOnTop
        />
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

export default App;
