import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {useNavigate} from 'react-router-dom';
import gsap from 'gsap';

// A decorative journey, not a navigation route or a claim of parking availability.
export default function ParkingTransition(){
 const navigate=useNavigate(),navigateRef=useRef(navigate),busy=useRef(false),root=useRef(null),[destination,setDestination]=useState(null);
 navigateRef.current=navigate;
 useEffect(()=>{
  const onClick=event=>{
   if(window.location.pathname!=='/'||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const link=event.target instanceof Element?event.target.closest('a[href]'):null;
   if(!link||(link.target&&link.target!=='_self')||link.hasAttribute('download'))return;
   const url=new URL(link.href,window.location.href);
   if(url.origin!==window.location.origin||url.pathname!=='/map'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   event.preventDefault();event.stopPropagation();
   if(busy.current)return;
   busy.current=true;document.body.classList.add('parking-transition-active');
   setDestination(url.pathname+url.search+url.hash);
  };
  const cancel=()=>{if(busy.current){busy.current=false;document.body.classList.remove('parking-transition-active');setDestination(null)}};
  document.addEventListener('click',onClick,true);window.addEventListener('popstate',cancel);
  return()=>{document.removeEventListener('click',onClick,true);window.removeEventListener('popstate',cancel);document.body.classList.remove('parking-transition-active')};
 },[]);
 useLayoutEffect(()=>{
  if(!destination||!root.current)return;
  const el=root.current,path=el.querySelector('.journey-route'),car=el.querySelector('.journey-car'),cover=el.querySelector('.journey-cover');
  const progress={value:0},length=path.getTotalLength();let navigated=false;
  const drive=()=>{const distance=progress.value*length,p=path.getPointAtLength(distance),a=path.getPointAtLength(Math.max(0,distance-1)),b=path.getPointAtLength(Math.min(length,distance+1));car.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+90})`)};
  const openMap=()=>{if(navigated)return;navigated=true;navigateRef.current(destination);window.scrollTo({top:0,behavior:'instant'})};
  const finish=()=>{openMap();document.body.classList.remove('parking-transition-active');busy.current=false;setDestination(null);requestAnimationFrame(()=>{const heading=document.querySelector('.map-workspace h1');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}})};
  const timeout=window.setTimeout(finish,6500);
  drive();gsap.set(el,{autoAlpha:0});gsap.set(path,{strokeDasharray:1000,strokeDashoffset:1000});gsap.set('.journey-destination',{scale:.65,opacity:0,transformOrigin:'50% 50%'});
  const timeline=gsap.timeline({onComplete:finish});
  timeline.to(el,{autoAlpha:1,duration:.35,ease:'power2.out'},0)
   .fromTo('.journey-copy',{y:18,opacity:0},{y:0,opacity:1,duration:.6,ease:'power2.out'},.1)
   .fromTo('.journey-map',{scale:.94,opacity:0},{scale:1,opacity:1,duration:.65,ease:'power2.out'},.12)
   .to(progress,{value:1,duration:2.05,ease:'power1.inOut',onUpdate:drive},.45)
   .to(path,{strokeDashoffset:0,duration:2.05,ease:'power1.inOut'},.45)
   .to('.journey-destination',{scale:1,opacity:1,duration:.4,ease:'back.out(1.7)'},2.2)
   .to('.journey-map',{scale:1.08,duration:.75,ease:'power2.inOut'},2.45)
   .to(cover,{autoAlpha:1,duration:.4,ease:'power2.in'},2.8)
   .call(openMap,null,3.2)
   .to(el,{autoAlpha:0,duration:.4,ease:'power2.out'},3.25);
  return()=>{window.clearTimeout(timeout);timeline.kill()};
 },[destination]);
 if(!destination)return null;
 return createPortal(<div className="parking-journey" ref={root} role="status" aria-live="polite">
  <span className="parking-transition-sr">Taking you to the demo parking map</span>
  <div className="journey-copy" aria-hidden="true"><div className="journey-eyebrow"><span/> PARKMITRA / A LITTLE CITY ADVENTURE</div><h2>Let’s find your <em>next turn.</em></h2><p>Taking the scenic route to the demo map.</p></div>
  <div className="journey-map" aria-hidden="true">
   <svg viewBox="0 0 1000 500" role="presentation">
    <defs><filter id="journey-shadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="7" stdDeviation="6" floodOpacity=".5"/></filter></defs>
    <g className="journey-blocks"><rect x="35" y="65" width="160" height="105" rx="18"/><rect x="240" y="45" width="180" height="105" rx="18"/><rect x="475" y="55" width="120" height="80" rx="18"/><rect x="650" y="30" width="150" height="75" rx="18"/><rect x="830" y="225" width="125" height="105" rx="18"/><rect x="48" y="285" width="145" height="100" rx="18"/><rect x="250" y="335" width="160" height="100" rx="18"/><rect x="470" y="350" width="175" height="100" rx="18"/><rect x="690" y="345" width="90" height="65" rx="18"/></g>
    <path className="journey-road-edge" d="M85 235 C210 235 225 215 305 215 S405 300 505 300 S635 210 705 210 S775 155 875 155"/>
    <path className="journey-road" d="M85 235 C210 235 225 215 305 215 S405 300 505 300 S635 210 705 210 S775 155 875 155"/>
    <path className="journey-road-dashes" d="M85 235 C210 235 225 215 305 215 S405 300 505 300 S635 210 705 210 S775 155 875 155"/>
    <path className="journey-route" pathLength="1000" d="M85 235 C210 235 225 215 305 215 S405 300 505 300 S635 210 705 210 S775 155 875 155"/>
    <g className="journey-destination"><circle cx="875" cy="155" r="40" fill="#fcb84c" opacity=".18"/><circle cx="875" cy="155" r="23" fill="#ffbf55"/><path d="M875 142c-6 0-10 4-10 10 0 7 10 15 10 15s10-8 10-15c0-6-4-10-10-10zm0 13a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" fill="#123d2a"/></g>
    <g className="journey-car" filter="url(#journey-shadow)"><image href="/images/scroll-car.png" x="-38" y="-50" width="76" height="100" preserveAspectRatio="xMidYMid meet"/></g>
   </svg>
   <div className="journey-map-caption"><span>● &nbsp; YOUR JOURNEY STARTS HERE</span><span>ILLUSTRATIVE ROUTE &nbsp; ↗</span></div>
  </div><div className="journey-bottom" aria-hidden="true"><span>MADE FOR BETTER CITY MOVEMENT</span><span>NAGPUR, INDIA &nbsp; ✳</span></div><div className="journey-cover"/>
 </div>,document.body);
}
