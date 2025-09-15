import React, { useState } from 'react';
import Track from './components/Track';
import Book from './components/Book';
import Admin from './components/Admin';

export default function App() {
  const [page, setPage] = useState('home');
  return (
    <div className="container">
      <header className="hero">
        <div className="hero-left">
          <h1>Indian Superfast International Courier Service</h1>
          <p className="tag">Live tracking • ETA • City-level updates</p>
          <nav className="nav">
            <button onClick={()=>setPage('home')}>Home</button>
            <button onClick={()=>setPage('track')}>Track Parcel</button>
            <button onClick={()=>setPage('book')}>Book Parcel</button>
            <button onClick={()=>setPage('admin')}>Admin</button>
          </nav>
        </div>
        <div className="hero-right">
          <svg className="plane" viewBox="0 0 64 64" width="160" height="80">
            <path d="M2 32 L62 4 L54 32 L62 60 Z" fill="#0ea5a4" opacity="0.9"/>
          </svg>
        </div>
      </header>
      <main className="main">
        {page==='home' && <div className="homeCard"><h2>Track your shipment live</h2><p>Enter tracking code to see which city your courier is in, ETA, and full timeline.</p></div>}
        {page==='track' && <Track/>}
        {page==='book' && <Book/>}
        {page==='admin' && <Admin/>}
      </main>
      <footer>© ISIC • Fast & Reliable International Courier</footer>
    </div>
  );
}
