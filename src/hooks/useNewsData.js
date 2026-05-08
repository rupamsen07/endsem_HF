import { useState, useEffect } from 'react';

export function useNewsData() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const cached = localStorage.getItem('newsData');
      const cacheTime = localStorage.getItem('newsTime');
      const now = new Date().getTime();

      // Cache for 15 minutes
      if (cached && cacheTime && now - parseInt(cacheTime) < 15 * 60 * 1000) {
        setNews(JSON.parse(cached));
        setLoading(false);
        return;
      }

      const apiKey = import.meta.env.VITE_NEWS_API_KEY;
      if (!apiKey) {
        throw new Error("Missing News API Key");
      }

      const res = await fetch(`https://api.currentsapi.services/v1/latest-news?language=en&apiKey=${apiKey}`);
      const data = await res.json();
      
      let articles = [];
      if (data && data.news) {
        articles = data.news.map((item) => {
          const fallbackImage = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop';
          return {
            id: item.id || Math.random().toString(36).substring(7),
            title: item.title || 'Untitled',
            source: item.category ? item.category.join(', ') : 'News', // using category as source for chart distribution
            author: item.author || 'Unknown Author',
            date: item.published || new Date().toISOString().split('T')[0],
            image: (item.image === 'None' || !item.image) ? fallbackImage : item.image,
            description: item.description || 'No description available',
            url: item.url || '#'
          };
        });
      }

      // Keep top 10
      articles = articles.slice(0, 10);
      
      setNews(articles);
      localStorage.setItem('newsData', JSON.stringify(articles));
      localStorage.setItem('newsTime', now.toString());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  return { news, loading, error, refreshNews: fetchNews };
}
