import React from 'react';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: any) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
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
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-bottom">
      <div className="flex justify-around items-center max-w-screen-lg mx-auto">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center py-3 px-4 rounded-lg transition-all ${
              currentPage === item.id
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
            aria-label={item.label}
            aria-current={currentPage === item.id ? 'page' : undefined}
          >
            <span className="text-xl mb-1">{item.icon}</span>
            <span className="text-xs font-medium whitespace-nowrap">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;
