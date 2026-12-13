import BrandMark from './BrandMark.jsx';
﻿import React,{useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,ArrowUp} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function Finale({Brand}){
 const root=useRef(null);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=gsap.context(()=>{
   const trigger={trigger:root.current,start:'top bottom',end:'bottom bottom',scrub:1};
   gsap.fromTo('.finale-sun',{rotation:-35,scale:.85},{rotation:30,scale:1.06,ease:'none',scrollTrigger:trigger});
   gsap.fromTo('.finale-sign',{y:60,rotation:6},{y:-15,rotation:-3,ease:'none',scrollTrigger:trigger});
   gsap.fromTo('.finale-word',{xPercent:10},{xPercent:-12,ease:'none',scrollTrigger:trigger});
  },root);
  return()=>ctx.revert();
 },[]);
 return <div className="finale" ref={root}><section className="finale-stage">
  <div className="finale-word" aria-hidden="true">GOOD TO GO / GOOD TO GO /</div>
  <div className="finale-layout"><div className="finale-copy"><div className="section-kicker">THE NEXT TURN IS YOURS</div><h2>Let’s make<br/><em>room to move.</em></h2><p>Take a look around the city and discover the PARKMITRA demo.</p><Link className="finale-button" to="/map">Explore the demo map <span><ArrowUpRight size={20}/></span></Link><small>DEMO DATA · NOT VERIFIED PARKING GUIDANCE</small></div>
  <div className="finale-art" aria-hidden="true"><div className="finale-sun">✳</div><div className="finale-sign"><div className="finale-sign-top"><span>PARKMITRA / NAGPUR</span><span>✳</span></div><div className="finale-pin"><BrandMark/></div><div className="finale-sign-bottom"><div><strong>Made for<br/>moving.</strong><small>A LITTLE MORE ROOM FOR EVERYONE</small></div><span>↗</span></div></div><div className="finale-art-label">YOUR CITY / YOUR NEXT TURN</div></div></div>
 </section><footer className="home-footer finale-footer"><Brand/><div className="finale-footer-note">BUILT FOR BETTER CITY MOVEMENT<br/><span>DEMONSTRATION CONCEPT · NAGPUR</span></div><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}} className="finale-back">BACK TO TOP <span><ArrowUp size={15}/></span></a></footer></div>
}
