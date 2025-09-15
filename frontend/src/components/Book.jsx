import React, { useState } from 'react';
import { createUser, bookParcel } from '../api';
export default function Book(){
  const [form,setForm]=useState({name:'',email:'',phone:'',sender_address:'',receiver_name:'',receiver_address:'',weight:'',route:''});
  const [msg,setMsg]=useState(''); const [err,setErr]=useState('');
  function onChange(e){ setForm(prev=>({...prev,[e.target.name]:e.target.value})); }
  async function submit(e){
    e.preventDefault(); setMsg(''); setErr('');
    try{
      const user = await createUser({name:form.name,email:form.email,phone:form.phone});
      // parse route if provided as comma-separated cities
      const route = form.route ? form.route.split(',').map(c=>({city:c.trim()})) : [];
      const parcel = await bookParcel({ userId: user.id, sender_address: form.sender_address, receiver_name: form.receiver_name, receiver_address: form.receiver_address, weight: form.weight, route });
      setMsg('Booked! Tracking code: '+parcel.tracking_code);
      setForm({name:'',email:'',phone:'',sender_address:'',receiver_name:'',receiver_address:'',weight:'',route:''});
    }catch(ex){ setErr(ex.message || 'Error'); }
  }
  return (
    <div>
      <h2>Book Parcel</h2>
      <form onSubmit={submit} className='formGrid'>
        <input name='name' placeholder='Your name' value={form.name} onChange={onChange} />
        <input name='email' placeholder='Email' value={form.email} onChange={onChange} />
        <input name='phone' placeholder='Phone' value={form.phone} onChange={onChange} />
        <textarea name='sender_address' placeholder='Sender address' value={form.sender_address} onChange={onChange} />
        <input name='receiver_name' placeholder='Receiver name' value={form.receiver_name} onChange={onChange} />
        <textarea name='receiver_address' placeholder='Receiver address' value={form.receiver_address} onChange={onChange} />
        <input name='weight' placeholder='Weight (kg)' value={form.weight} onChange={onChange} />
        <input name='route' placeholder='Planned route (comma separated cities) e.g. Mumbai,Delhi,London' value={form.route} onChange={onChange} />
        <button type='submit'>Book</button>
      </form>
      {msg && <p style={{color:'green'}}>{msg}</p>}
      {err && <p style={{color:'red'}}>{err}</p>}
    </div>
  );
}
