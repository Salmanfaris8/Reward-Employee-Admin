import { Search, Bell, Menu, LogOut } from 'lucide-react';

interface TopBarProps {
  onToggleSidebar: () => void;
  onLogout: () => void;
  isCollapsed: boolean;
}

export function TopBar({ onToggleSidebar, isCollapsed, onLogout }: TopBarProps) {

  const data = JSON.parse(
    localStorage.getItem("employee_data")
  );

  const isDesktop = window.innerWidth >= 1024;
  const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/40 border-b border-white/30 shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Header */}
          <div className="flex-shrink-0">
            <h1
              className="bg-gradient-to-r from-pink-500 to-pink-300 bg-clip-text text-transparent font-bold whitespace-nowrap"
              style={{
                fontSize: isDesktop ? "1.5rem" : isTablet ? "1.25rem" : "1.5rem",
              }}
            >
              {!isDesktop ? "CEA" : "ClubInd Employee Admin"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-4">
          <div className="flex items-center gap-3 pl-4 border-l border-white/30">
            <div className="text-right hidden sm:block">
              <div className="font-semibold text-gray-800">
                {data?.name?.charAt(0).toUpperCase() + data?.name?.slice(1)}
              </div>
              <div className="text-sm text-gray-500">Super Admin</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white shadow-lg font-bold uppercase">
              {data?.name?.charAt(0)}
            </div>
          </div>

          {/* Logout Button */}
          <div className="p-3 border-t border-white/30">
            <button
              onClick={onLogout}
              className={`w-full flex items-center ${
                isTablet && isCollapsed ? "justify-center" : "gap-3"
              } px-4 py-3 rounded-xl transition-all duration-200 text-red-500 hover:bg-red-50 hover:shadow-md cursor-pointer`}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {(!isTablet || !isCollapsed) && (
                <span className="text-sm font-medium whitespace-nowrap hidden lg:flex">
                  Logout
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}