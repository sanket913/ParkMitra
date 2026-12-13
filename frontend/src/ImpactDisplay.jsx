import React,{useEffect,useRef,useState} from 'react';
import {MapPin,Map,Car,Clock3,ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function ImpactDisplay({request}){
 const [zones,setZones]=useState(null),root=useRef(null);
 useEffect(()=>{request('/zones').then(setZones).catch(()=>setZones(null))},[request]);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=gsap.context(()=>{
   gsap.fromTo('.scoreboard-dial',{rotation:-30},{rotation:35,ease:'none',scrollTrigger:{trigger:root.current,start:'top bottom',end:'bottom top',scrub:1}});
   gsap.utils.toArray('.scoreboard-card').forEach((card,i)=>gsap.fromTo(card,{y:50+i*10,rotation:i%2?3:-3},{y:0,rotation:0,ease:'none',scrollTrigger:{trigger:card,start:'top 100%',end:'top 50%',scrub:1}}));
   gsap.fromTo('.scoreboard-caption',{xPercent:5},{xPercent:-12,ease:'none',scrollTrigger:{trigger:root.current,start:'top bottom',end:'bottom top',scrub:1}});
  },root);
  return()=>ctx.revert();
 },[]);
 const stats=[{value:zones?.length??'—',label:'Public demo zones',icon:MapPin},{value:zones?new Set(zones.map(z=>z.area)).size:'—',label:'Demo areas shown',icon:Map},{value:zones?zones.reduce((sum,z)=>sum+z.capacity,0):'—',label:'Simulated capacity',icon:Car},{value:'—',label:'Search time not measured',icon:Clock3}];
 return <section className="scoreboard-section" ref={root}>
  <div className="scoreboard-dial" aria-hidden="true">✳</div><div className="scoreboard-caption" aria-hidden="true">LITTLE SIGNALS / BIG PICTURE /</div>
  <div className="scoreboard-heading"><div><div className="section-kicker">07 / A LOOK AT THE DEMO</div><h2>Small signals.<br/><em>Big picture.</em></h2></div><p>Here’s what’s in our demo dataset today. These numbers describe the concept, not measured city impact.</p></div>
  <div className="scoreboard-grid">{stats.map(({value,label,icon:Icon},i)=><article className="scoreboard-card" key={label}><div className="scoreboard-card-top"><span>0{i+1} / DEMO</span><span className="scoreboard-icon"><Icon size={18}/></span></div><strong>{value}</strong><div className="scoreboard-card-bottom"><span>{label}</span><span aria-hidden="true">↗</span></div></article>)}</div>
  <div className="scoreboard-bottom"><span>✳ &nbsp; ILLUSTRATIVE DATA · NO REAL-WORLD IMPACT CLAIMED</span><Link to="/map">Explore the demo <ArrowUpRight size={16}/></Link></div>
 </section>
}
