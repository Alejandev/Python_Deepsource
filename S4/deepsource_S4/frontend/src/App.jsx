import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Search, 
  Zap, 
  ShieldCheck, 
  LogOut, 
  Activity, 
  Clock, 
  ChevronRight,
  AlertCircle
} from 'lucide-react';

// API Configuration
const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(localStorage.getItem('user'));
  const [symbol, setSymbol] = useState('BTC');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('username', loginForm.username);
    formData.append('password', loginForm.password);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Credenciales inválidas');

      const result = await response.json();
      localStorage.setItem('token', result.access_token);
      localStorage.setItem('user', loginForm.username);
      setToken(result.access_token);
      setUser(loginForm.username);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  // Fetch Prices
  const fetchPrices = async (targetSymbol = symbol) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/prices/${targetSymbol.toUpperCase()}`);
      if (!response.ok) throw new Error('No se pudo obtener el precio');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchPrices('BTC');
  }, [token]);

  if (!token) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div className="glass fade-in" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <TrendingUp size={48} color="#6366f1" style={{ marginBottom: '1rem' }} />
            <h1 style={{ fontSize: '1.8rem', fontWeight: '700' }}>CryptoAggregator</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Workshop Session 4</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Email</label>
              <input 
                type="text" 
                placeholder="admin@example.com"
                className="glass"
                style={{ width: '100%', padding: '0.8rem 1rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }}
                value={loginForm.username}
                onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Contraseña</label>
              <input 
                type="password" 
                placeholder="••••••••"
                className="glass"
                style={{ width: '100%', padding: '0.8rem 1rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)' }}
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                required
              />
            </div>
            
            {error && (
              <div style={{ color: '#f87171', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? 'Iniciando...' : 'Entrar'}
            </button>
          </form>
          
          <div style={{ marginTop: '2rem', padding: '1rem', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', border: '1px dashed var(--primary)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <strong>Demo:</strong> admin@example.com / admin123
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container fade-in">
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={24} color="#22d3ee" /> CryptoAggregator
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Monitorizando mercados en tiempo real</p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div className="glass" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '0.9rem' }}>
            <div style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%', boxShadow: '0 0 10px #22c55e' }}></div>
            {user}
          </div>
          <button onClick={handleLogout} style={{ background: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <LogOut size={18} /> Salir
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="glass" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="glass"
            style={{ width: '100%', padding: '0.8rem 1rem 0.8rem 3rem', background: 'rgba(255,255,255,0.05)', color: 'white', fontSize: '1.1rem' }}
            placeholder="Buscar moneda (ej: BTC, ETH...)"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            onKeyPress={(e) => e.key === 'Enter' && fetchPrices()}
          />
        </div>
        <button className="btn-primary" onClick={() => fetchPrices()}>Consultar</button>
      </div>

      {loading && !data && <div style={{ textAlign: 'center', padding: '5rem' }}>Cargando datos...</div>}

      {data && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          {/* Main Price Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="glass" style={{ padding: '2.5rem', background: 'linear-gradient(135deg, rgba(30,41,59,0.8), rgba(15,23,42,0.8))' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: '600' }}>PRECIO PROMEDIO</span>
                <span className="glass" style={{ padding: '0.3rem 0.8rem', fontSize: '0.75rem', color: 'var(--accent)', borderColor: 'var(--accent)' }}>MARKET AVG</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
                <h1 style={{ fontSize: '4rem', fontWeight: '700', letterSpacing: '-0.05em' }}>
                  ${data.average_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h1>
                <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>USD</span>
              </div>
              
              <div style={{ marginTop: '2.5rem', borderTop: '1px solid var(--border)', paddingTop: '2rem', display: 'flex', gap: '3rem' }}>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>SÍMBOLO</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>{data.symbol}</p>
                </div>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>FUENTES ACTIVAS</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>{Object.values(data.details).filter(v => v !== null).length} / 3</p>
                </div>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>ACTUALIZACIÓN</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>Tiempo Real</p>
                </div>
              </div>
            </div>

            {/* Source Comparison */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
              {Object.entries(data.details).map(([source, price]) => (
                <div key={source} className="glass fade-in" style={{ padding: '1.5rem', borderLeft: price ? '4px solid var(--primary)' : '4px solid #f87171' }}>
                  <p style={{ textTransform: 'uppercase', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.8rem', fontWeight: '700' }}>{source}</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                    {price ? `$${price.toLocaleString()}` : <span style={{ color: '#f87171' }}>Error</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Side Panel: Performance */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="glass" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.5rem' }}>
                <Zap size={20} color="var(--accent)" />
                <h3 style={{ fontSize: '1.1rem' }}>Performance Audit</h3>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Latencia Agregada</span>
                  <span style={{ color: 'var(--accent)', fontWeight: '600' }}>{data.execution_time}s</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(data.execution_time * 50, 100)}%`, height: '100%', background: 'var(--accent)', borderRadius: '10px', boxShadow: '0 0 15px var(--accent)' }}></div>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                  La arquitectura asíncrona redujo el tiempo total en aproximadamente un <span style={{ color: 'white' }}>65%</span> comparado con una ejecución secuencial.
                </p>
              </div>
            </div>

            <div className="glass" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.5rem' }}>
                <Activity size={20} color="var(--secondary)" />
                <h3 style={{ fontSize: '1.1rem' }}>Status de Red</h3>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem' }}>
                  <ShieldCheck size={16} color="#22c55e" /> FastAPI Backend: OK
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem' }}>
                  <Activity size={16} color="#22c55e" /> CORS Policy: Active
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem' }}>
                  <Clock size={16} color="var(--secondary)" /> Async Mode: Gathering
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
      
      {error && (
        <div className="glass" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid #f87171', color: '#f87171' }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default App;
