import React, {useState} from 'react';
export default function Signup({ onLogin }){
  const [form,setForm] = useState({ name:'', email:'', address:'', password:'' });
  const [msg,setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch(import.meta.env.VITE_API_BASE + '/api/v1/auth/signup', {
      method:'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(form)
    });
    const data = await res.json();
    if (res.ok) {
      setMsg('Signup successful — please login');
      // optionally auto-login by calling /login
      const login = await fetch(import.meta.env.VITE_API_BASE + '/api/v1/auth/login', {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email: form.email, password: form.password })
      });
      if (login.ok) {
        const j = await login.json();
        onLogin(j.token, j.user);
      }
    } else {
      setMsg(JSON.stringify(data));
    }
  };
  return (
    <div className="card" style={{width:360}}>
      <h4>Signup</h4>
      <form onSubmit={submit}>
        <input required placeholder="Name (20-60 chars)" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={{width:'100%',marginBottom:8}} />
        <input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} style={{width:'100%',marginBottom:8}} />
        <input placeholder="Address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} style={{width:'100%',marginBottom:8}} />
        <input required type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} style={{width:'100%',marginBottom:8}} />
        <button type="submit">Signup</button>
      </form>
      <div style={{marginTop:8,color:'green'}}>{msg}</div>
    </div>
  );
}
