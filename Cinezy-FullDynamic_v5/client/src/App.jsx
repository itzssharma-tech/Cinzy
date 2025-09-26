import React, {useEffect, useState} from 'react';
import axios from 'axios';

export default function App(){
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(()=>{
    async function load(){
      try{
        const res = await axios.get('/api/trending');
        setItems(res.data.results || []);
      }catch(e){
        console.warn('TMDB fetch failed');
      }
    }
    load();
  },[]);

  async function openDetails(item){
    setSelected(item);
    try{
      const res = await axios.get('/api/vidlink/'+item.id);
      setSelected(prev => ({...prev, vidlink: res.data.embed_url}));
    }catch(err){
      setSelected(prev => ({...prev, vidlink: null}));
    }
  }

  return (
    <div style={{padding:20,fontFamily:'Inter, Arial'}}>
      <h1 style={{color:'#ff5c7c'}}>Cinezy</h1>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:12}}>
        {items.map(it=>(
          <div key={it.id} style={{background:'#07101a',padding:8,borderRadius:8,cursor:'pointer'}}
               onClick={()=>openDetails(it)}>
            <div style={{fontWeight:700}}>{it.title || it.name}</div>
          </div>
        ))}
      </div>
      {selected && (
        <div style={{position:'fixed',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,0.6)'}} onClick={()=>setSelected(null)}>
          <div style={{background:'#071225',padding:20,borderRadius:12,width:'90%',maxWidth:900}} onClick={e=>e.stopPropagation()}>
            <h3>{selected.title || selected.name}</h3>
            {selected.vidlink ? (
              <>
                <a className="watch-now-btn" href={selected.vidlink} target="_blank" rel="noopener noreferrer">▶ Watch Now</a>
                <iframe title="Vidlink Player" src={selected.vidlink} width="100%" height="480" frameBorder="0" allowFullScreen></iframe>
              </>
            ) : (
              <p>No Vidlink available</p>
            )}
          </div>
        </div>
      )}
      <style>{`.watch-now-btn{display:inline-block;margin-top:12px;padding:12px 20px;background:#ff5c7c;color:#fff;font-weight:700;border-radius:12px;text-decoration:none}`}</style>
    </div>
  );
}
