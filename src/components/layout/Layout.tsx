import { ReactNode } from 'react';
import { 
  ClipboardList, 
  FileText, 
  Settings, 
  Rocket, 
  LayoutDashboard,
  UserCircle2
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../../store/useStore';

const navItems = [
  { path: '/', label: 'Projects', icon: LayoutDashboard },
];

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { users, currentUser, setCurrentUser } = useStore();

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:block select-none shadow-sm flex-shrink-0 flex flex-col">
        <div className="h-16 flex items-center gap-2 px-6 border-b border-slate-100 flex-shrink-0">
          <div className="bg-primary-500 p-2 rounded-lg">
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900">DeployFlow</span>
        </div>
        
        <nav className="p-4 space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link 
                key={item.path} 
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary-50 text-primary-600' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-primary-600' : 'text-slate-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Switcher Footer */}
        <div className="p-4 border-t border-slate-100">
          <div className="mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Role</div>
          <div className="relative">
            <select
              value={currentUser?.id || ''}
              onChange={(e) => setCurrentUser(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-3 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 cursor-pointer"
            >
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
            <UserCircle2 className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200/50 flex flex-shrink-0 items-center px-8 shadow-sm justify-between md:hidden">
            <span className="font-bold text-lg flex items-center gap-2">
                <Rocket className="w-5 h-5 text-primary-500" />
                DeployFlow
            </span>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
