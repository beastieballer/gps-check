export default function BottomNav({ active, onNavigate }) {
  const tabs = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'today', label: 'Today', icon: '📋' },
    { id: 'log', label: 'Log', icon: '⏱️' },
    { id: 'gps', label: 'GPS', icon: '🧭' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-50 safe-area-bottom">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onNavigate(tab.id)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 min-w-[56px]
              ${active === tab.id
                ? 'text-accent scale-105'
                : 'text-text-dim hover:text-text active:scale-95'
              }`}
          >
            <span className="text-xl leading-none">{tab.icon}</span>
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
