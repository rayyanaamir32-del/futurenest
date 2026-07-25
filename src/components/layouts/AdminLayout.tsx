import { Outlet, Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { LayoutDashboard, FileText, Settings, LogOut, Home, Link as LinkIcon } from 'lucide-react';

export default function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 shadow-sm flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
          <span className="text-xl font-bold font-serif text-charcoal">FutureNest Admin</span>
        </div>
        
        <nav className="flex-1 py-4 px-3 space-y-1">
          <Link to="/admin" className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <LayoutDashboard className="mr-3 w-5 h-5" />
            Dashboard
          </Link>
          <Link to="/admin/posts" className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <FileText className="mr-3 w-5 h-5" />
            Posts
          </Link>
          <Link to="/admin/affiliates" className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <LinkIcon className="mr-3 w-5 h-5" />
            Affiliates
          </Link>
          <Link to="/admin/settings" className="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <Settings className="mr-3 w-5 h-5" />
            Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-2">
          <Link to="/" className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-50">
            <Home className="mr-3 w-4 h-4" />
            View Site
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-md text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut className="mr-3 w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
