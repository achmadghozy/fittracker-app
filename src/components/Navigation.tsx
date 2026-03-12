import React from 'react';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: any) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Home',
      icon: '🏠',
    },
    {
      id: 'workout',
      label: 'Workouts',
      icon: '💪',
    },
    {
      id: 'calorie',
      label: 'Nutrition',
      icon: '🥗',
    },
    {
      id: 'photo',
      label: 'Progress',
      icon: '📸',
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: '⚙️',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-neutral-900 to-neutral-800 border-t-2 border-primary-500/50 px-2 py-2 safe-bottom z-50 backdrop-blur-lg">
      <div className="flex justify-around items-center max-w-screen-lg mx-auto gap-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center py-3 px-3 rounded-2xl transition-all duration-200 transform ${
              currentPage === item.id
                ? 'bg-gradient-to-br from-primary-600 to-primary-700 text-white shadow-glow scale-105'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-700/50'
            }`}
            aria-label={item.label}
            aria-current={currentPage === item.id ? 'page' : undefined}
          >
            <span className="text-2xl mb-0.5">{item.icon}</span>
            <span className="text-xs font-bold whitespace-nowrap tracking-tight">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;
