import React,{useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,Clock3,Users,ShieldCheck,Layers3} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const signals=[
 {icon:Clock3,title:'Freshness',text:'How recent are the reports?'},
 {icon:Users,title:'Confirmations',text:'Have others seen the same thing?'},
 {icon:ShieldCheck,title:'Reporter reliability',text:'How reliable are the contributors?'},
 {icon:Layers3,title:'Consistency',text:'Do the reports tell a consistent story?'}
];
export default function ConfidenceSignals(){
 const root=useRef(null);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=gsap.context(()=>{
   gsap.fromTo('.signal-board',{y:55,rotation:3},{y:-20,rotation:-1,ease:'none',scrollTrigger:{trigger:root.current,start:'top 90%',end:'bottom 25%',scrub:1}});
   gsap.utils.toArray('.signal-item').forEach((item,i)=>gsap.fromTo(item,{x:18+i*8},{x:0,ease:'none',scrollTrigger:{trigger:item,start:'top 95%',end:'top 55%',scrub:1}}));
   gsap.fromTo('.signal-stamp',{rotation:-20},{rotation:20,ease:'none',scrollTrigger:{trigger:root.current,start:'top bottom',end:'bottom top',scrub:1}});
  },root);
  return()=>ctx.revert();
 },[]);
 return <section className="confidence confidence-signals" ref={root}>
  <div className="signal-copy"><div className="section-kicker">05 / UNDERSTANDING CONFIDENCE</div><h2>Better clues.<br/><em>Clearer decisions.</em></h2><p>Parking changes. Confidence helps you understand the quality of community reports by looking at a few useful signals together.</p><p className="signal-disclaimer">Confidence describes report reliability. It is not a guarantee of a free space or a calibrated probability.</p><Link to="/map" className="signal-link">Explore the demo map <span><ArrowUpRight size={18}/></span></Link></div>
  <div className="signal-scene"><div className="signal-stamp" aria-hidden="true">✳</div><div className="signal-board"><div className="signal-board-top"><span>THE CONFIDENCE CHECK</span><span>4 SIGNALS / ONE PICTURE</span></div><div className="signal-board-heading"><div><small>THE IDEA IS SIMPLE</small><h3>Look closer<span>.</span></h3></div><div className="signal-board-badge">REPORT<br/>QUALITY <b>↗</b></div></div><div className="signal-list">{signals.map(({icon:Icon,title,text},i)=><div className="signal-item" key={title}><span className="signal-icon"><Icon size={19}/></span><div><strong>{title}</strong><small>{text}</small></div><span className="signal-item-number">0{i+1}</span></div>)}</div><div className="signal-board-bottom"><span>✳ &nbsp; A LITTLE MORE CONTEXT</span><span>ILLUSTRATIVE DEMO</span></div></div><div className="signal-note"><span>✦</span><div><strong>More than a pin.</strong><small>Context for the journey ahead.</small></div></div></div>
 </section>
}
