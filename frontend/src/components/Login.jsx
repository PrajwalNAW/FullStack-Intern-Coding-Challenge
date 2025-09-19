import React, {useState} from 'react';
export default function Login({ onLogin }){
  const [form,setForm] = useState({ email:'', password:'' });
  const [msg,setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch(import.meta.env.VITE_API_BASE + '/api/v1/auth/login', {
      method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form)
    });
    const data = await res.json();
    if (res.ok) { onLogin(data.token, data.user); } else setMsg(data.message || JSON.stringify(data));
  };
  return (
    <div className="card" style={{width:320}}>
      <h4>Login</h4>
      <form onSubmit={submit}>
        <input required type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} style={{width:'100%',marginBottom:8}} />
        <input required type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} style={{width:'100%',marginBottom:8}} />
        <button type="submit">Login</button>
      </form>
      <div style={{marginTop:8,color:'red'}}>{msg}</div>
    </div>
  );
}
