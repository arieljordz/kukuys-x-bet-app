import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

// Context
import { ThemeProvider } from "./context/ThemeContext";

// Layout
import MainLayout from "./layouts/MainLayout";

// Pages
import LoginPage from "./pages/Login/LoginPage";
import PlaceBet from "./pages/PlaceBet/PlaceBet";
import BetHistory from "./pages/BetHistory/BetHistory";
import DepositFunds from "./pages/DepositFunds/DepositFunds";
import WithdrawFunds from "./pages/WithdrawFunds/WithdrawFunds";
import ManageMatchesPage from "./pages/ManageMatches/ManageMatchesPage";
import PaymentAccountsPage from "./pages/PaymentAccounts/PaymentAccountsPage";
import MyAccount from "./pages/MyAccount/MyAccount";

const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;

function App() {
  return (
    <ThemeProvider>
      <GoogleOAuthProvider clientId={API_KEY}>
        <BrowserRouter>
          <Routes>
            {/* Login page without layout */}
            <Route path="/" element={<LoginPage />} />

            {/* Pages with layout */}
            <Route element={<MainLayout />}>
              <Route path="/place-bet" element={<PlaceBet />} />
              <Route path="/bet-history" element={<BetHistory />} />
              <Route path="/deposit-funds" element={<DepositFunds />} />
              <Route path="/withdraw-funds" element={<WithdrawFunds />} />
              <Route path="/manage-matches" element={<ManageMatchesPage />} />
              <Route path="/payment-accounts" element={<PaymentAccountsPage />} />
              <Route path="/my-account" element={<MyAccount />} />
            </Route>
          </Routes>

          <ToastContainer position="top-right" autoClose={2000} />
        </BrowserRouter>
      </GoogleOAuthProvider>
    </ThemeProvider>
  );
}

export default App;
