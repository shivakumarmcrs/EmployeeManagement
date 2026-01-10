import { NavLink } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Building, 
  FileText, 
  Settings, 
  BarChart3,
  HelpCircle,
  LogOut,
  Check,
  Circle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({ closeSidebar }) => {
  const navigate = useNavigate();

  const navigationItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: Home, active: false },
    { name: 'Employees', path: '/admin/employees', icon: Users, active: true },
    // { name: 'Departments', path: '/admin/departments', icon: Building, active: false },
    { name: 'Reports', path: '/admin/reports', icon: BarChart3, active: false },
    { name: 'Attendance', path: '/admin/attedence', icon: FileText, active: false },
    // { name: 'Settings', path: '/admin/settings', icon: Settings, active: false },
    // { name: 'Help', path: '/admin/help', icon: HelpCircle, active: false },
  ];

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    navigate('/');
    if (closeSidebar) closeSidebar();
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Logo Section - Matching your screenshot */}
      <div className="flex items-center justify-center h-16 px-4 border-b">
        <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
      </div>

      {/* Navigation Items - Checkbox style like screenshot */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navigationItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={closeSidebar}
            className={({ isActive }) => 
              `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                isActive || item.active
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <div className="flex items-center justify-center w-5 h-5 mr-3">
              {item.active ? (
                <Check className="h-4 w-4 text-blue-600" />
              ) : (
                <Circle className="h-4 w-4 text-gray-400" />
              )}
            </div>
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* User Info & Logout - Matching your screenshot */}
      <div className="border-t p-4 bg-gray-50">
        <div className="flex items-center px-2 py-3 mb-4">
          <div className="flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
              <span className="text-gray-600 font-semibold">AU</span>
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">Admin User</p>
            <p className="text-xs text-gray-500">AdminUser</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;