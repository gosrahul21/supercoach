import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function MobileLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      
      {/* Main Content - Expands to fill available space */}
      {/* We add 'pb-20' to ensure content isn't hidden behind the bottom bar */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 pb-24">
        <Outlet />
      </main>

      {/* Fixed Bottom Navigation */}
      <BottomNav />
      
    </div>
  );
}