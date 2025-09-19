import React, {useState, useEffect} from 'react';
import StoreList from './components/StoreList';
import Login from './components/Login';
import Signup from './components/Signup';

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')||'null'));

  useEffect(()=> {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [token, user]);

  if (!token) {
    return (
      <div style={{padding:20}}>
        <h2>Rating App Demo</h2>
        <div style={{display:'flex',gap:20}}>
          <Signup onLogin={(t,u)=>{ setToken(t); setUser(u); }} />
          <Login onLogin={(t,u)=>{ setToken(t); setUser(u); }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{padding:20}}>
      <header style={{display:'flex', justifyContent:'space-between'}}>
        <h3>Welcome {user?.name}</h3>
        <div>
          <button onClick={()=>{ setToken(''); setUser(null); }}>Logout</button>
        </div>
      </header>
      <StoreList token={token} />
    </div>
  );
}
