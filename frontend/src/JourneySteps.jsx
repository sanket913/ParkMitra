import React,{useEffect,useRef} from 'react';
import {MapPin,ShieldCheck,Navigation,ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const steps=[
 {number:'01',label:'FIND',title:'Discover',body:'Explore simulated parking zones near your destination on the map.',icon:MapPin,detail:'PICK A PLACE'},
 {number:'02',label:'CHECK',title:'Understand',body:'See how fresh and consistent community reports are before you set out.',icon:ShieldCheck,detail:'CHECK THE REPORTS'},
 {number:'03',label:'GO',title:'Get moving',body:'Choose a demo zone and open directions in your preferred map app.',icon:Navigation,detail:'READY TO EXPLORE'}
];
export default function JourneySteps(){
 const root=useRef(null);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=gsap.context(()=>{
   gsap.fromTo('.journey-track-fill',{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:'.journey-cards',start:'top 85%',end:'bottom 55%',scrub:1}});
   gsap.utils.toArray('.journey-card').forEach((card,i)=>{
    gsap.fromTo(card,{y:45+i*12,rotation:i===1?2:-2},{y:0,rotation:0,ease:'none',scrollTrigger:{trigger:card,start:'top 100%',end:'top 50%',scrub:1}});
   });
   gsap.fromTo('.journey-doodle',{rotation:-25,y:25},{rotation:20,y:-25,ease:'none',scrollTrigger:{trigger:root.current,start:'top bottom',end:'bottom top',scrub:1}});
  },root);
  return()=>ctx.revert();
 },[]);
 return <section id="intelligence" className="journey-section" ref={root}>
  <div className="journey-doodle" aria-hidden="true">✳</div>
  <div className="journey-heading"><div><div className="section-kicker">04 / HOW IT WORKS</div><h2>Three little steps.<br/><em>One better journey.</em></h2></div><p>From finding a place to setting off, here’s how the demo helps you explore.</p></div>
  <div className="journey-cards"><div className="journey-track" aria-hidden="true"><span className="journey-track-fill"/></div>{steps.map(({number,label,title,body,icon:Icon,detail})=><article className="journey-card" key={number}><div className="journey-card-top"><span className="journey-number">{number}</span><span className="journey-label">{label} / 03</span></div><div className="journey-illustration"><span className="journey-icon"><Icon size={32} strokeWidth={1.7}/></span><span className="journey-spark" aria-hidden="true">✳</span></div><h3>{title}</h3><p>{body}</p><div className="journey-card-foot"><span>{detail}</span><span aria-hidden="true">↗</span></div></article>)}</div>
  <div className="journey-outro"><span>ALL LOCATIONS AND REPORTS ARE SIMULATED</span><Link to="/map">Try the demo map <ArrowUpRight size={16}/></Link></div>
 </section>
}
