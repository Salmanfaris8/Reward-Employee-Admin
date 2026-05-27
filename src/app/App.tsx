import { useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage";

import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { PartnerStores } from "./components/PartnerStores";
import { Employees } from "./components/Employees";
import { Customers } from "./components/Customers";
import { Transactions } from "./components/Transactions";
import { AdsOffers } from "./components/AdsOffers";
import { Campaigns } from "./components/Campaigns";
import { Payments } from "./components/Payments";
import { Reports } from "./components/Reports";
import { Settings } from "./components/Settings";
import { SubTransactions } from "./components/SubTransactions";
import { Subscriptions } from "./components/Subscriptions";
import { SubAddons } from "./components/SubAddons";
import { Category } from "./components/Category";

export default function App() {
  const [activeSection, setActiveSection] = useState("stores");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    window.innerWidth < 1024
  );

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // CHECK TOKEN
  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setSidebarCollapsed(window.innerWidth < 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("employee_token");
    const expiry = localStorage.getItem("employee_token_expiry");

    if (!token || !expiry) {
      logout();
      return;
    }

    if (Date.now() > Number(expiry)) {
      logout();
      return;
    }

    setIsLoggedIn(true);
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("employee_token");
    localStorage.removeItem("employee_data");
    localStorage.removeItem("employee_token_expiry");
    localStorage.removeItem("dev_otp");

    setIsLoggedIn(false);
  };

  // AUTO CHECK EVERY 5 SECONDS
  useEffect(() => {
    const interval = setInterval(() => {
      const expiry = localStorage.getItem("employee_token_expiry");

      if (expiry && Date.now() > Number(expiry)) {
        logout();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const renderSection = () => {
    switch (activeSection) {
      case "stores":
        return <PartnerStores />;
      default:
        return <PartnerStores />;
    }
  };

  // LOGIN PAGE
  if (!isLoggedIn) {
    return <LoginPage setIsLoggedIn={setIsLoggedIn} />;
  }

  // DASHBOARD
  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(135deg, #FADADD 0%, #FEE2E2 50%, #FCE7F3 100%)",
      }}
    >
      <div className="transition-all duration-300">
        <TopBar
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onLogout={logout}
          isCollapsed={sidebarCollapsed}
        />

        <main className="p-6">{renderSection()}</main>
      </div>
    </div>
  );
}