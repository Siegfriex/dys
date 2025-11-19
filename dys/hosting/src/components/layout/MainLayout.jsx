import { Link, Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-gray-100 p-4">
        <nav className="space-y-2">
          <Link to="/" className="block p-2 hover:bg-gray-200 rounded">Home</Link>
          <Link to="/upload" className="block p-2 hover:bg-gray-200 rounded">Upload</Link>
          <Link to="/search" className="block p-2 hover:bg-gray-200 rounded">Search</Link>
          <Link to="/mypage" className="block p-2 hover:bg-gray-200 rounded">My Page</Link>
          <Link to="/settings" className="block p-2 hover:bg-gray-200 rounded">Settings</Link>
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;

