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
    
    { name: 'Reports', path: '/admin/reports', icon: BarChart3, active: false },
    { name: 'Attendance', path: '/admin/attedence', icon: FileText, active: false },
    
  ];

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    navigate('/');
    if (closeSidebar) closeSidebar();
  };

  return (
    <div className="h-full flex flex-col bg-white">
     
      <div className="flex items-center justify-center h-16 px-4 border-b">
        <h1 className="text-xl font-bold text-gray-900"></h1>
      </div>

      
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

      
      <div className="border-t p-4 bg-gray-50">
        <div className="flex items-center px-2 py-3 mb-4">
        
          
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