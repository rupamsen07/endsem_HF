import { useState } from 'react';
import { Moon, Sun, RefreshCw, MapPin, Gauge, Navigation, Users } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { useISSData } from './hooks/useISSData';
import { useNewsData } from './hooks/useNewsData';
import { MapCard } from './components/MapCard';
import { SpeedChart } from './components/SpeedChart';
import { NewsDashboard } from './components/NewsDashboard';
import { Chatbot } from './components/Chatbot';

function StatCard({ title, value, subtitle, icon: Icon, colorClass }) {
  return (
    <div className="bg-[var(--color-card)] rounded-xl p-6 shadow-sm border border-[var(--color-card-border)] flex items-center gap-4">
      <div>
        <p className="text-sm text-black/60 dark:text-gray-400 font-medium">{title}</p>
        <h3 className="text-3xl font-bold mt-1 text-black dark:text-white">{value}</h3>
      </div>
    </div>
  );
}

function App() {
  const { theme, toggleTheme } = useTheme();
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  
  const { 
    issData, 
    history, 
    speedHistory, 
    peopleInSpace, 
    nearestPlace, 
    loading: issLoading, 
    refreshAll: refreshISS 
  } = useISSData(autoRefresh);

  const { 
    news, 
    loading: newsLoading, 
    error: newsError, 
    refreshNews 
  } = useNewsData();

  const handleRefreshAll = () => {
    refreshISS();
    refreshNews();
  };

  const handleToggleTheme = () => {
    toggleTheme();
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setToastMessage(`Switched to ${newTheme} mode`);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const currentSpeed = speedHistory.length > 0 ? speedHistory[speedHistory.length - 1].speed : 0;

  return (
    <div className="min-h-screen pb-10 transition-colors bg-[var(--bg-color)]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg animate-in fade-in slide-in-from-top-2">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <header className="pt-8 pb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-widest text-teal-600 uppercase">MISSION CONTROL DASHBOARD</p>
            <h1 className="text-4xl font-extrabold text-black dark:text-white mt-1">
              Real-Time ISS and News Intelligence
            </h1>
          </div>
          
          <button 
            onClick={handleToggleTheme}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            <span className="text-sm font-medium text-black dark:text-white">
              Switch to {theme === 'light' ? 'Dark' : 'Light'}
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-10">
        
        {/* Top Section: Stats Grid */}
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <h2 className="text-2xl font-bold text-black dark:text-white">ISS Live Tracking</h2>
            <div className="flex gap-3">
              <button 
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${autoRefresh ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'}`}
              >
                Auto-Refresh: {autoRefresh ? 'ON' : 'OFF'}
              </button>
              <button 
                onClick={handleRefreshAll}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 hover:opacity-90 transition-opacity text-sm font-medium"
              >
                <RefreshCw className={`w-4 h-4 ${(issLoading) ? 'animate-spin' : ''}`} />
                Refresh Now
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Latitude / Longitude" 
              value={issData.lat === 0 ? "..." : `${issData.lat.toFixed(2)}°, ${issData.lng.toFixed(2)}°`}
            />
            <StatCard 
              title="Speed" 
              value={issLoading && !currentSpeed ? "..." : `${currentSpeed.toFixed(2)} km/h`}
            />
            <StatCard 
              title="Nearest Place" 
              value={nearestPlace}
            />
            <StatCard 
              title="Tracked Positions" 
              value={history.length.toString()}
            />
          </div>
        </div>

        {/* Middle Section: Map & Speed Chart */}
        <div className="grid lg:grid-cols-12 gap-6 h-[450px]">
          <div className="lg:col-span-8 h-full">
            <MapCard issData={issData} history={history} />
          </div>
          <div className="lg:col-span-4 h-full">
            <SpeedChart data={speedHistory} />
          </div>
        </div>

        {/* Bottom Section: News Dashboard */}
        <NewsDashboard news={news} loading={newsLoading} error={newsError} />
      </main>

      {/* Chatbot */}
      <Chatbot 
        issData={issData} 
        speed={currentSpeed} 
        nearestPlace={nearestPlace} 
        topNews={news.slice(0, 3)} 
      />
    </div>
  );
}

export default App;
