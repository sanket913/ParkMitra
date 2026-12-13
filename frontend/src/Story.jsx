import React,{useEffect,useRef} from 'react';
import {ArrowDownRight,ArrowRight} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Story(){
 const root=useRef(null);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const context=gsap.context(()=>{
   const timeline=gsap.timeline({scrollTrigger:{trigger:root.current,start:'top 85%',end:'bottom 20%',scrub:1}});
   timeline.fromTo('.discovery-map',{y:65,rotation:5,scale:.94},{y:-45,rotation:-2,scale:1,ease:'none'},0)
    .fromTo('.discovery-route',{strokeDashoffset:1000},{strokeDashoffset:0,ease:'none'},.05)
    .fromTo('.discovery-pin',{y:28,scale:.8},{y:-15,scale:1,ease:'none'},.15)
    .fromTo('.discovery-float',{y:35},{y:-35,ease:'none'},0)
    .fromTo('.discovery-word',{xPercent:8},{xPercent:-12,ease:'none'},0);
  },root);
  return()=>context.revert();
 },[]);
 return <section id="story" className="story-discovery home-content-start" ref={root}>
  <p className="home-disclaimer">DEMO DATA: Locations, approvals and reports are simulated, not verified parking guidance.</p>
  <div className="discovery-word" aria-hidden="true">LOOK AGAIN / LOOK AGAIN</div>
  <div className="discovery-layout">
   <div className="discovery-copy">
    <div className="section-kicker">01 / THE EVERYDAY PROBLEM</div>
    <h2>The city has<br/><em>more to show.</em></h2>
    <p>Busy roads tell only half the story. A different turn could reveal possibilities hiding just around the corner.</p>
    <a href="#opportunity" className="discovery-link">See the opportunity <span><ArrowRight size={17}/></span></a>
   </div>
   <div className="discovery-visual" aria-label="Illustration of a possible route through a city. This is not a real parking location.">
    <div className="discovery-map" aria-hidden="true">
     <div className="discovery-map-header"><span>THE CITY / A CLOSER LOOK</span><span>21° 08' N</span></div>
     <svg viewBox="0 0 560 460" role="presentation">
      <rect width="560" height="460" fill="#c6d1b6"/>
      <g fill="#a4b69b" stroke="#8ca288" strokeWidth="2"><path d="M0 0H176L142 105H0Z"/><path d="M236 0H560V98L404 135 205 105Z"/><path d="M0 174L128 155 204 232 160 357 0 382Z"/><path d="M237 170L374 183 403 267 306 333 207 276Z"/><path d="M443 161L560 137V460H451L419 302Z"/><path d="M0 426L160 401 206 460H0Z"/><path d="M240 390L333 354 413 460H263Z"/></g>
      <g fill="none" stroke="#e8ead7" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"><path d="M-30 145L150 126 213 142 399 158 590 110"/><path d="M170 -30L150 126 189 181 220 260 178 379 230 490"/><path d="M-20 405L178 379 302 345 416 285 590 315"/><path d="M397 155L416 285 429 355 437 490"/></g>
      <g fill="none" stroke="#9bac99" strokeWidth="1.5" strokeDasharray="4 7"><path d="M-30 145L150 126 213 142 399 158 590 110"/><path d="M170 -30L150 126 189 181 220 260 178 379 230 490"/><path d="M-20 405L178 379 302 345 416 285 590 315"/></g>
      <path d="M-10 405L178 379 220 260 189 181 150 126 213 142 310 151" fill="none" stroke="#234b36" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity=".18"/>
      <path className="discovery-route" pathLength="1000" d="M-10 405L178 379 220 260 189 181 150 126 213 142 310 151" fill="none" stroke="#e5a341" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="310" cy="151" r="14" fill="#193e2b" stroke="#f6c568" strokeWidth="6"/>
     </svg>
     <div className="discovery-map-footer"><span>ILLUSTRATIVE CITY VIEW</span><span>NOT A REAL ROUTE</span></div>
     <div className="discovery-pin"><span>P</span></div>
    </div>
    <div className="discovery-float"><span className="discovery-float-icon"><ArrowDownRight size={20}/></span><div><strong>Take another look</strong><small>There’s more around the corner.</small></div></div>
    <div className="discovery-stamp" aria-hidden="true">A NEW<br/>PERSPECTIVE <span>✳</span></div>
   </div>
  </div>
  <div className="discovery-bottom" aria-hidden="true"><span>SCROLL TO DISCOVER</span><span>THE CITY IS FULL OF POSSIBILITIES ↗</span></div>
 </section>
}
