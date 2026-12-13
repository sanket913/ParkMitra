import React,{useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export default function Opportunity(){
 const root=useRef(null);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const context=gsap.context(()=>{
   const motion=gsap.timeline({scrollTrigger:{trigger:root.current,start:'top 85%',end:'bottom 20%',scrub:1}});
   motion.fromTo('.game-board',{y:55,rotation:4},{y:-35,rotation:-2,ease:'none',duration:3},0)
    .fromTo('.game-car',{x:-175,y:0,rotation:0,transformOrigin:'center center'},{x:0,y:0,rotation:0,ease:'none',duration:1.2},0)
    .to('.game-car',{rotation:-90,duration:.25,ease:'none'},1.2)
    .to('.game-car',{y:-105,ease:'none',duration:1.1},1.45)
    .fromTo('.game-spot',{scale:.6,opacity:.45},{scale:1,opacity:1,stagger:.15,transformOrigin:'center',duration:.45},1.3)
    .fromTo('.game-badge',{y:30},{y:-25,ease:'none',duration:3},0);
  },root);
  return()=>context.revert();
 },[]);
 return <section id="opportunity" className="opportunity opportunity-game" ref={root}>
  <div className="opp-copy home-reveal"><div className="section-kicker">02 / A DIFFERENT PERSPECTIVE</div><h2>Take the<br/><em>interesting turn.</em></h2><p>A little local knowledge can make the city easier to explore. Follow the road and see the possibilities hiding beyond the busy street.</p><Link className="button cream" to="/map">Explore the map <ArrowUpRight size={16}/></Link><div className="game-hint"><span>↓</span> SCROLL TO TAKE A DIFFERENT TURN</div></div>
  <div className="game-scene" aria-label="Illustrated city scene showing a car turning toward potential parking. This is not a real route or parking location.">
   <div className="game-board">
    <div className="game-top"><span>✳ &nbsp; THE CITY, REIMAGINED</span><span>LEVEL 02 / EXPLORE</span></div>
    <svg viewBox="0 0 640 470" role="presentation" aria-hidden="true">
     <rect width="640" height="470" rx="6" fill="#8fae8a"/>
     <g fill="#759673"><path d="M0 0H252V155H0zM388 0H640V155H388zM0 310H252V470H0zM388 310H640V470H388z"/></g>
     <path d="M0 175H640V290H0zM270 0H370V470H270z" fill="#244e3a"/>
     <path d="M0 232H640M320 0V470" stroke="#d4dfc4" strokeWidth="3" strokeDasharray="17 19" opacity=".6"/>
     <g fill="#d5dec8"><rect x="22" y="22" width="89" height="63" rx="4"/><rect x="120" y="22" width="101" height="63" rx="4"/><rect x="30" y="98" width="111" height="37" rx="4"/><rect x="410" y="25" width="91" height="67" rx="4"/><rect x="510" y="25" width="102" height="67" rx="4"/><rect x="420" y="106" width="166" height="30" rx="4"/><rect x="30" y="332" width="92" height="78" rx="4"/><rect x="132" y="332" width="95" height="45" rx="4"/><rect x="410" y="333" width="86" height="75" rx="4"/><rect x="507" y="333" width="104" height="75" rx="4"/></g>
     <g fill="#557e59"><circle cx="162" cy="118" r="13"/><circle cx="195" cy="119" r="10"/><circle cx="444" cy="125" r="10"/><circle cx="183" cy="410" r="18"/><circle cx="218" cy="414" r="12"/><circle cx="556" cy="429" r="15"/><circle cx="590" cy="426" r="11"/></g>
     <g className="game-spot" transform="translate(338 50)"><rect width="25" height="37" rx="5" fill="#f7c366"/><text x="12.5" y="25" textAnchor="middle" fontSize="18" fontWeight="bold" fontFamily="Arial" fill="#214633">P</text></g>
     <g className="game-spot" transform="translate(338 98)"><rect width="25" height="37" rx="5" fill="#f7c366"/><text x="12.5" y="25" textAnchor="middle" fontSize="18" fontWeight="bold" fontFamily="Arial" fill="#214633">P</text></g>
     <g transform="translate(300 250)"><g className="game-car"><rect x="-20" y="-12" width="40" height="24" rx="9" fill="#f3bd5f" stroke="#fff0c8" strokeWidth="2"/><rect x="-7" y="-9" width="14" height="18" rx="3" fill="#264f3a"/><path d="M14 -7v14" stroke="#fff0c8" strokeWidth="2"/></g></g>
    </svg>
    <div className="game-bottom"><span>● &nbsp; POTENTIAL PARKING</span><span>ILLUSTRATIVE ONLY</span></div>
   </div>
   <div className="game-badge"><span>↗</span><div><strong>Take the side lane</strong><small>A new perspective on the city</small></div></div>
   <div className="game-index" aria-hidden="true">02 <span>/</span> 03</div>
  </div>
 </section>
}
