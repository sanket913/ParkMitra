import React,{useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,Eye,MessageCircle,Heart} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const moments=[{icon:Eye,title:'Notice a change',text:'See a full zone, a space or an obstruction.'},{icon:MessageCircle,title:'Share an update',text:'Send a report from the map or a zone’s QR code.'},{icon:Heart,title:'Help the next driver',text:'Fresh reports add context for the community.'}];
export default function CommunityStory(){
 const root=useRef(null);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=gsap.context(()=>{
   const trigger={trigger:root.current,start:'top bottom',end:'bottom top',scrub:1};
   gsap.fromTo('.community-skyline-back',{xPercent:-7},{xPercent:7,ease:'none',scrollTrigger:trigger});
   gsap.fromTo('.community-skyline-front',{xPercent:8},{xPercent:-8,ease:'none',scrollTrigger:trigger});
   gsap.fromTo('.community-orbit',{rotation:-25},{rotation:35,ease:'none',scrollTrigger:trigger});
   gsap.utils.toArray('.community-moment').forEach((el,i)=>gsap.fromTo(el,{y:55+i*15,rotation:i===1?3:-2},{y:0,rotation:0,ease:'none',scrollTrigger:{trigger:el,start:'top 100%',end:'top 50%',scrub:1}}));
  },root);
  return()=>ctx.revert();
 },[]);
 return <section className="community-story" ref={root}>
  <div className="community-scene-bg" aria-hidden="true"><div className="community-orbit">✳</div><div className="community-skyline-back"/><div className="community-skyline-front"/></div>
  <div className="community-story-inner"><div className="community-story-copy"><div className="section-kicker">06 / A CITY BUILT TOGETHER</div><h2>Good neighbours.<br/><em>Better journeys.</em></h2><p>Drivers and participating shopkeepers share what they see. Reports have a shelf life, so old information doesn’t pose as a live update.</p><Link to="/map" className="community-story-link">Explore the demo map <span><ArrowUpRight size={18}/></span></Link></div>
  <div className="community-story-visual"><div className="community-visual-header"><span>✳ &nbsp; SMALL UPDATES, BIGGER PICTURE</span><span>COMMUNITY / 01—03</span></div><div className="community-moments">{moments.map(({icon:Icon,title,text},i)=><article className="community-moment" key={title}><span className="community-moment-icon"><Icon size={20}/></span><div><small>0{i+1} / {['NOTICE','SHARE','HELP'][i]}</small><h3>{title}</h3><p>{text}</p></div><span className="community-moment-arrow" aria-hidden="true">↗</span></article>)}</div><div className="community-visual-foot"><span>MADE BETTER TOGETHER</span><span>ILLUSTRATIVE DEMO</span></div></div></div>
  <div className="community-story-bottom"><span>✳ &nbsp; KEEP THE CITY MOVING</span><span>A QR code identifies a zone; it does not verify a vacancy.</span></div>
 </section>
}
