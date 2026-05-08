import { useState, useEffect, useCallback, useRef } from 'react';

function calculateSpeed(pos1, pos2, timeDiffSeconds) {
  if (timeDiffSeconds <= 0) return 0;
  const R = 6371; // Earth's radius in km
  const toRad = (deg) => deg * (Math.PI / 180);
  const dLat = toRad(pos2.lat - pos1.lat);
  const dLon = toRad(pos2.lng - pos1.lng);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(pos1.lat)) * Math.cos(toRad(pos2.lat)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // distance in km
  const speedKmh = (distance / timeDiffSeconds) * 3600;
  return speedKmh;
}

export function useISSData(autoRefresh = true) {
  const [issData, setIssData] = useState({ lat: 0, lng: 0, timestamp: 0 });
  const [history, setHistory] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [peopleInSpace, setPeopleInSpace] = useState(0);
  const [nearestPlace, setNearestPlace] = useState('Fetching...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPeople = useCallback(async () => {
    try {
      const res = await fetch('http://api.open-notify.org/astros.json');
      const data = await res.json();
      setPeopleInSpace(data.number);
    } catch (e) {
      console.error("Failed to fetch astros", e);
    }
  }, []);

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`);
      const data = await res.json();
      if (data.error) {
        setNearestPlace('Over ocean / remote area');
      } else {
        const city = data.address.city || data.address.town || data.address.village || data.address.county || '';
        const country = data.address.country || '';
        setNearestPlace(city ? `${city}, ${country}` : country || 'Unknown Location');
      }
    } catch (e) {
      setNearestPlace('Over ocean / remote area');
    }
  };

  const fetchISS = useCallback(async () => {
    try {
      const res = await fetch('http://api.open-notify.org/iss-now.json');
      const data = await res.json();
      const newPos = {
        lat: parseFloat(data.iss_position.latitude),
        lng: parseFloat(data.iss_position.longitude),
        timestamp: data.timestamp
      };
      
      setIssData(prev => {
        if (prev.timestamp > 0) {
          const timeDiff = newPos.timestamp - prev.timestamp;
          if (timeDiff > 0) {
             const speed = calculateSpeed(prev, newPos, timeDiff);
             setSpeedHistory(sh => {
                const updated = [...sh, { time: new Date(newPos.timestamp * 1000).toLocaleTimeString(), speed: Math.round(speed) }];
                return updated.slice(-30);
             });
          }
        }
        return newPos;
      });

      setHistory(prev => [...prev, [newPos.lat, newPos.lng]].slice(-15));
      
      reverseGeocode(newPos.lat, newPos.lng);
      setLoading(false);
      setError(null);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }, []);

  const refreshAll = () => {
    setLoading(true);
    fetchISS();
    fetchPeople();
  };

  useEffect(() => {
    fetchPeople();
    fetchISS();
  }, [fetchPeople, fetchISS]);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchISS();
      }, 15000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh, fetchISS]);

  return { issData, history, speedHistory, peopleInSpace, nearestPlace, loading, error, refreshAll };
}
