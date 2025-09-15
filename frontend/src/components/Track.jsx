import React, { useState } from 'react';
import { fetchParcel } from '../api';

export default function Track(){
  const [code,setCode]=useState(''); const [loading,setLoading]=useState(false); const [data,setData]=useState(null); const [err,setErr]=useState('');
  async function handle(e){ e.preventDefault(); setErr(''); setData(null); setLoading(true); try{ const res = await fetchParcel(code.trim()); setData(res); }catch(ex){ setErr(ex.message || 'Not found'); }finally{ setLoading(false); } }
  return (
    <div>
      <h2>Live Track</h2>
      <form onSubmit={handle}><input placeholder='ISIC-XXXX' value={code} onChange={e=>setCode(e.target.value)} /> <button>Track</button></form>
      {loading && <p>Loading...</p>}
      {err && <p style={{color:'red'}}>{err}</p>}
      {data && (
        <div className='result'>
          <h3>Current Status: {data.parcel.status}</h3>
          <p><strong>Current city:</strong> {data.parcel.current_city}</p>
          <p><strong>Expected delivery:</strong> {new Date(data.parcel.expected_delivery).toLocaleString()}</p>
          <h4>Timeline</h4>
          <ol>
            {data.events.map(ev => <li key={ev.id}><strong>{new Date(ev.event_time).toLocaleString()}</strong> — {ev.status} @ {ev.city} — {ev.description}</li>)}
          </ol>
        </div>
      )}
    </div>
  );
}
