import React,{useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,ArrowUpRight,LockKeyhole,ShieldCheck} from 'lucide-react';
import BrandMark from './BrandMark.jsx';

const showDemo=import.meta.env.DEV||import.meta.env.VITE_ENABLE_DEMO_ADMIN==='true';
export default function AdminGateway({request,token,children}){
 const [stage,setStage]=useState(token()?'checking':'login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[intro,setIntro]=useState(()=>!token()&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches),timer=useRef(null),introPlayed=useRef(false),arrowRef=useRef(null),[origin,setOrigin]=useState({x:50,y:50});
 useEffect(()=>{
  let alive=true;
  if(token())request('/auth/me').then(me=>{if(alive)setStage(me.role==='admin'?'dashboard':'login')}).catch(err=>{if(!alive)return;if(err.status===401){localStorage.removeItem('pm_token');setStage('login')}else{setError(err.message);setStage('connection')}});
  return()=>{alive=false;clearTimeout(timer.current)};
 },[]);
 useEffect(()=>{
  if(stage!=='login'||introPlayed.current)return;
  introPlayed.current=true;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setIntro(false);return}
  setIntro(true);const introTimer=window.setTimeout(()=>setIntro(false),2800);
  return()=>window.clearTimeout(introTimer);
 },[stage]);
 useEffect(()=>{for(const el of document.querySelectorAll('.gateway-header,.gateway-layout'))el.inert=intro;},[intro,stage]);
 async function submit(event){
  event.preventDefault();if(busy)return;setBusy(true);setError('');
  try{const result=await request('/auth/login',{method:'POST',body:JSON.stringify({email,password})});
   if(result.role!=='admin'){setError('This account does not have administrator access.');return}
   const rect=arrowRef.current?.getBoundingClientRect();if(rect)setOrigin({x:rect.left+rect.width/2,y:rect.top+rect.height/2});
   localStorage.setItem('pm_token',result.access_token);setPassword('');setStage('success');
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   timer.current=window.setTimeout(()=>setStage('dashboard'),reduced?0:6500);
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }
 if(stage==='dashboard')return <div className={origin.x!==50?'gateway-dashboard-arrival':undefined}>{React.cloneElement(children,{onSignOut:()=>{localStorage.removeItem('pm_token');setOrigin({x:50,y:50});setError('');setStage('login')}})}</div>;
 if(stage==='checking'||stage==='connection')return <main className="admin-gateway-status"><BrandMark/><p role={stage==='connection'?'alert':'status'}>{stage==='checking'?'Checking your admin session…':error}</p>{stage==='connection'&&<button onClick={()=>window.location.reload()}>Try again</button>}<Link to="/map">Back to parking</Link></main>;
 return <main className="admin-gateway">
  <div className="admin-gateway-backdrop" aria-hidden="true"><div className="admin-gateway-grid"/><svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><path className="gateway-route-shadow" d="M-60 690 C130 650 110 480 300 475 S520 375 480 245 S590 85 850 100"/><path className="gateway-route-line" d="M-60 690 C130 650 110 480 300 475 S520 375 480 245 S590 85 850 100"/><circle cx="300" cy="475" r="9"/><circle cx="480" cy="245" r="9"/><circle cx="610" cy="111" r="9"/><g className="gateway-route-car"><animateMotion dur="12s" repeatCount="indefinite" rotate="auto" path="M-60 690 C130 650 110 480 300 475 S520 375 480 245 S590 85 850 100"/><g transform="rotate(90)"><image href="/images/scroll-car.png" x="-31" y="-31" width="62" height="62"/></g></g></svg><div className="gateway-orbit orbit-one"/><div className="gateway-orbit orbit-two"/></div>
  <header className="gateway-header"><Link className="gateway-brand" to="/"><BrandMark/><span>PARKMITRA<small>SPACE FOR A BETTER CITY</small></span></Link><Link className="gateway-back" to="/map">Back to parking <ArrowUpRight size={15}/></Link></header>
  <div className="gateway-layout"><section className="gateway-story"><div className="gateway-kicker"><span/> PARKMITRA / CITY CONTROL</div><h1>A better city<br/><em>starts here.</em></h1><p>One place to review zones, understand reports, and keep the city moving.</p><div className="gateway-story-card"><span className="gateway-story-icon"><ShieldCheck size={21}/></span><span><strong>Your city, in view.</strong><small>ADMIN WORKSPACE · DEMONSTRATION</small></span><span aria-hidden="true">↗</span></div><div className="gateway-caption">NAGPUR, INDIA <span>✳</span> MADE FOR MOVEMENT</div></section>
  <section className="gateway-card" aria-label="Administrator sign in"><div className="gateway-card-top"><span>ADMIN ACCESS</span><LockKeyhole size={17}/></div><h2>Welcome back<span>.</span></h2><p>Sign in to open your city dashboard.</p><form onSubmit={submit}><label>Email address<input type="email" autoComplete="username" required placeholder="admin@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p className="gateway-error" role="alert">{error}</p>}<button type="submit" className="gateway-submit" disabled={busy}>{busy?'Signing in…':'Enter dashboard'}<span ref={arrowRef}><ArrowRight size={18}/></span></button></form>
  {showDemo&&<button type="button" className="gateway-demo" onClick={()=>{setEmail('admin@parkmitra.demo');setPassword('parkmitra-demo');setError('')}}><span className="gateway-demo-icon">✳</span><span><strong>Try the demo admin account</strong><small>Tap to fill in the demo credentials</small></span><span aria-hidden="true">↗</span></button>}</section></div>
  {intro&&stage==='login'&&<div className="gateway-intro" role="status" aria-live="polite"><div className="gateway-intro-grid" aria-hidden="true"/><div className="gateway-intro-frame" aria-hidden="true"><span/><span/><span/><span/></div><div className="gateway-intro-content"><div className="gateway-intro-mark"><BrandMark/><span className="gateway-intro-ring"/></div><p className="gateway-intro-kicker">PARKMITRA / CITY CONTROL</p><h2>Welcome to<br/><em>the control room.</em></h2><p className="gateway-intro-sub">Preparing your admin workspace</p><div className="gateway-intro-progress" aria-hidden="true"><span/></div><div className="gateway-intro-meta"><span>NAGPUR, INDIA</span><span>ADMIN SIGN IN</span></div></div><button type="button" className="gateway-intro-skip" onClick={()=>setIntro(false)}>Skip intro <ArrowRight size={14}/></button></div>}
  {stage==='success'&&<div className="gateway-drive" role="status" aria-live="polite" style={{'--start-x':`${origin.x}px`,'--start-y':`${origin.y}px`}}><div className="gateway-drive-scene" aria-hidden="true"><div className="gateway-drive-glow"/><div className="gateway-drive-landscape"/><div className="gateway-drive-signal"><span className="signal-red"/><span className="signal-amber"/><span className="signal-green"/></div><div className="gateway-drive-road"><div className="gateway-drive-lanes"/><div className="gateway-drive-bay"><span>ADMIN</span><b>P</b></div></div></div><div className="gateway-drive-car" aria-hidden="true"><div className="gateway-drive-arrow"><ArrowRight size={18}/></div><img src="/images/scroll-car.png" alt=""/></div><div className="gateway-drive-copy"><span>ACCESS GRANTED <ShieldCheck size={14}/></span><h2>Taking you to<br/><em>city control.</em></h2><p>Your dashboard is ready.</p></div></div>}
 </main>;
}
