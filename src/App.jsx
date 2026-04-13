import { useState } from 'react';
import { useStore } from './hooks';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Today from './pages/Today';
import Log from './pages/Log';
import GPS from './pages/GPS';
import Settings from './pages/Settings';

export default function App() {
  const [data, setData] = useStore();
  const [page, setPage] = useState('home');

  const renderPage = () => {
    switch (page) {
      case 'home': return <Home data={data} />;
      case 'today': return <Today data={data} setData={setData} onNavigate={setPage} />;
      case 'log': return <Log data={data} setData={setData} />;
      case 'gps': return <GPS data={data} setData={setData} />;
      case 'settings': return <Settings data={data} setData={setData} />;
      default: return <Home data={data} />;
    }
  };

  return (
    <div className="min-h-dvh bg-bg">
      <main className="max-w-lg mx-auto px-4 pb-24 pt-2">
        {renderPage()}
      </main>
      <BottomNav active={page} onNavigate={setPage} />
    </div>
  );
}
