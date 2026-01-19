import { useState, useEffect } from 'react';
import { TrendingUp, RefreshCw } from 'lucide-react';
import './App.css';

function App() {
  const [cryptos, setCryptos] = useState([]);
  const [filteredCryptos, setFilteredCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCryptos = async () => {
    try {
      setRefreshing(true);
      const response = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false'
      );
      
      if (!response.ok) throw new Error('Failed to fetch data');
      
      const data = await response.json();
      setCryptos(data);
      setFilteredCryptos(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCryptos();
    const interval = setInterval(fetchCryptos, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const filtered = cryptos.filter(crypto =>
      crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crypto.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCryptos(filtered);
  }, [searchTerm, cryptos]);

  const formatPrice = (price) => {
    if (price >= 1) {
      return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `$${price.toFixed(6)}`;
  };

  const formatMarketCap = (marketCap) => {
    if (marketCap >= 1e12) return `$${(marketCap / 1e12).toFixed(2)}T`;
    if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(2)}B`;
    if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(2)}M`;
    return `$${marketCap.toLocaleString()}`;
  };

  const formatVolume = (volume) => {
    if (volume >= 1e9) return `$${(volume / 1e9).toFixed(2)}B`;
    if (volume >= 1e6) return `$${(volume / 1e6).toFixed(2)}M`;
    return `$${volume.toLocaleString()}`;
  };

  const totalMarketCap = cryptos.reduce((sum, crypto) => sum + (crypto.market_cap || 0), 0);
  const total24hVolume = cryptos.reduce((sum, crypto) => sum + (crypto.total_volume || 0), 0);
  const avgChange = cryptos.length > 0 
    ? cryptos.reduce((sum, crypto) => sum + (crypto.price_change_percentage_24h || 0), 0) / cryptos.length 
    : 0;

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading cryptocurrency data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>
            <TrendingUp size={32} />
            Crypto Tracker
          </h1>
          <div className="header-actions">
            {lastUpdated && (
              <span className="last-updated">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button 
              onClick={fetchCryptos} 
              className="refresh-btn"
              disabled={refreshing}
            >
              <RefreshCw size={20} className={refreshing ? 'spinning' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Market Cap</div>
            <div className="stat-value">{formatMarketCap(totalMarketCap)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">24h Volume</div>
            <div className="stat-value">{formatVolume(total24hVolume)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg 24h Change</div>
            <div className="stat-value" style={{ color: avgChange >= 0 ? '#10b981' : '#ef4444' }}>
              {avgChange >= 0 ? '+' : ''}{avgChange.toFixed(2)}%
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Cryptocurrencies</div>
            <div className="stat-value">{cryptos.length}</div>
          </div>
        </div>

        <div className="search-bar">
          <input
            type="text"
            className="search-input"
            placeholder="Search cryptocurrencies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredCryptos.length === 0 ? (
          <div className="no-results">No cryptocurrencies found</div>
        ) : (
          <div className="crypto-grid">
            {filteredCryptos.map((crypto) => (
              <div key={crypto.id} className="crypto-card">
                <div className="crypto-rank">#{crypto.market_cap_rank}</div>
                
                <div className="crypto-info">
                  <img 
                    src={crypto.image} 
                    alt={crypto.name}
                    className="crypto-icon"
                  />
                  <div className="crypto-name">
                    <span className="crypto-name-text">{crypto.name}</span>
                    <span className="crypto-symbol">{crypto.symbol}</span>
                  </div>
                </div>

                <div className="crypto-price">
                  <div className="price-value">{formatPrice(crypto.current_price)}</div>
                  <span className={`price-change ${crypto.price_change_percentage_24h >= 0 ? 'positive' : 'negative'}`}>
                    {crypto.price_change_percentage_24h >= 0 ? '+' : ''}
                    {crypto.price_change_percentage_24h?.toFixed(2)}%
                  </span>
                </div>

                <div className="crypto-stats">
                  <div className="stat-row">
                    <span className="stat-row-label">Market Cap:</span>
                    <span className="stat-row-value">{formatMarketCap(crypto.market_cap)}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-row-label">Volume:</span>
                    <span className="stat-row-value">{formatVolume(crypto.total_volume)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
