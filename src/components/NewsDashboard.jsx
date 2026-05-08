import { useState, useMemo } from 'react';
import { Search, ChevronDown, RefreshCw } from 'lucide-react';

export function NewsDashboard({ news, loading, error, refreshNews }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  const processedNews = useMemo(() => {
    let filtered = news.filter(article => {
      return article.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
             article.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
             article.source.toLowerCase().includes(searchTerm.toLowerCase());
    });

    filtered.sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      return 0;
    });

    return filtered;
  }, [news, searchTerm, sortBy]);

  if (loading) {
    return (
      <div className="bg-[var(--color-card)] rounded-xl p-6 shadow-sm border border-[var(--color-card-border)] animate-pulse h-[400px]"></div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-6 rounded-xl border border-red-200 dark:border-red-800 text-center">
        <p className="font-bold text-lg mb-2">Failed to load news</p>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-card)] rounded-xl p-6 shadow-sm border border-[var(--color-card-border)] flex flex-col h-[600px]">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-black dark:text-white">Breaking News</h2>
        <button 
          onClick={refreshNews}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700 transition-colors text-sm font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Controls Toolbar */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search title, author..." 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-500 transition-colors text-sm text-black dark:text-white"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="px-4 py-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-gray-400 dark:focus:border-gray-500 cursor-pointer text-sm text-black dark:text-white"
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
        >
          <option value="date-desc">Sort by Date: Newest</option>
          <option value="date-asc">Sort by Date: Oldest</option>
        </select>
      </div>

      {/* List Layout */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
        {processedNews.length === 0 ? (
          <p className="text-center text-gray-500 mt-10">No articles found.</p>
        ) : (
          processedNews.map((article) => (
            <a 
              key={article.id} 
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-stretch p-3 rounded-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all group"
            >
              {/* Thumbnail */}
              <div className="w-24 h-16 shrink-0 rounded overflow-hidden mr-4 bg-gray-100 dark:bg-gray-800">
                {article.image && (
                  <img src={article.image} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              
              {/* Text */}
              <div className="flex-1 flex flex-col justify-center min-w-0 mr-4">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span className="font-medium truncate max-w-[120px]">{article.source || article.author}</span>
                  <span>•</span>
                  <span>{new Date(article.date).toLocaleDateString()}</span>
                </div>
                <h4 className="text-base font-bold text-black dark:text-white leading-tight truncate">
                  {article.title}
                </h4>
              </div>

              {/* Action Button */}
              <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded my-auto bg-gray-100 dark:bg-gray-800 group-hover:bg-red-50 dark:group-hover:bg-red-900/30 transition-colors">
                <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-red-500 transition-colors -rotate-90" />
              </div>
            </a>
          ))
        )}
      </div>
    </div>
  );
}
