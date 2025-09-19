import React, {useState, useEffect} from 'react';
import RatingWidget from './RatingWidget';

export default function StoreList({ token }){
  const [stores,setStores] = useState([]);
  const [search, setSearch] = useState('');
  async function fetchStores(){
    const url = new URL(import.meta.env.VITE_API_BASE + '/api/v1/stores');
    if (search) url.searchParams.set('search', search);
    const res = await fetch(url.toString(), { headers: { Authorization: 'Bearer ' + token } });
    const j = await res.json();
    setStores(j.stores || []);
  }
  useEffect(()=> { fetchStores(); }, []);
  return (
    <div>
      <div style={{margin:'12px 0'}}>
        <input placeholder="Search stores by name or address" value={search} onChange={e=>setSearch(e.target.value)} />
        <button onClick={fetchStores}>Search</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:12}}>
        {stores.map(s=>(
          <div key={s.id} className="card">
            <h4>{s.name}</h4>
            <div>{s.address}</div>
            <div>Avg Rating: {s.avg_rating || 0}</div>
            <div>Your Rating: {s.user_rating || 'Not rated'}</div>
            <RatingWidget initial={s.user_rating} onSubmit={async (r)=> {
              const rr = await fetch(import.meta.env.VITE_API_BASE + '/api/v1/stores/' + s.id + '/rating', {
                method:'POST', headers: { 'Content-Type':'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ rating: r })
              });
              if (rr.ok) fetchStores();
            }} />
          </div>
        ))}
      </div>
    </div>
  );
}
