import React,{useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,ArrowDown,MapPin} from 'lucide-react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function Hero({Header}){
 const scene=useRef(null),root=useRef(null);
 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches)return;
  const ctx=gsap.context(()=>{
   gsap.fromTo('.hero-intro > *',{opacity:0,y:24},{opacity:1,y:0,stagger:.1,duration:.85,ease:'power3.out',delay:.1});
   gsap.set('.hero-chapter',{autoAlpha:0});
   gsap.set('.hero-route',{autoAlpha:0});
   gsap.set('.hero-route-path',{strokeDasharray:1,strokeDashoffset:1});
   const story=gsap.timeline({scrollTrigger:{trigger:root.current,start:'top top',end:'bottom bottom',scrub:1,invalidateOnRefresh:true}});
   story.to(scene.current,{scale:1.18,xPercent:-4,yPercent:1,ease:'none',duration:3},0)
    .to('.hero-intro',{autoAlpha:0,duration:.45},.28)
    .to('.hero-place',{autoAlpha:0,y:20,duration:.35},.2)
    .to('.hero-chapter-one',{autoAlpha:1,duration:.45},.55)
    .to('.hero-chapter-one',{autoAlpha:0,duration:.45},1.35)
    .to('.hero-chapter-two',{autoAlpha:1,duration:.45},1.7)
    .to('.hero-route',{autoAlpha:1,duration:.3},1.55)
    .to('.hero-route-path',{strokeDashoffset:0,duration:.8,ease:'none'},1.7)
    .to('.hero-unifier',{opacity:1,duration:.6},2.4)
    .to('.hero-progress-fill',{scaleX:1,duration:3,ease:'none'},0);
  },root);
  return()=>ctx.revert();
 },[]);
 return <section className="hero hero-immersive" ref={root}>
  <div className="hero-stage">
   <div className="hero-scene" ref={scene} aria-hidden="true"/>
   <div className="hero-shade" aria-hidden="true"/>
   <div className="hero-unifier" aria-hidden="true"/>
   <Header/>
   <div className="hero-intro">
    <div className="hero-tag"><span className="hero-tag-dot"/> MADE FOR BETTER CITY MOVEMENT <span className="hero-tag-separator"/> NAGPUR, INDIA</div>
    <h1>Find the space.<br/><em>Skip the traffic.</em></h1>
    <p>A better way to find the possibilities hiding just around the corner.</p>
    <div className="hero-actions"><Link className="hero-primary" to="/map">Find parking <span><ArrowUpRight size={17}/></span></Link><a className="hero-secondary" href="#story">Explore the story <ArrowDown size={16}/></a></div>
   </div>
   <div className="hero-chapter hero-chapter-one">
    <div className="hero-tag"><span className="hero-tag-dot"/> THE EVERYDAY SEARCH</div>
    <h2>A busy road.<br/><em>A longer search.</em></h2>
    <p>When parking is hard to see, every turn can take a little longer.</p>
   </div>
   <div className="hero-chapter hero-chapter-two">
    <div className="hero-tag"><span className="hero-tag-dot"/> A DIFFERENT TURN</div>
    <h2>Look a little<br/><em>closer.</em></h2>
    <p>Nearby side lanes can hold possibilities. Let’s make them easier to discover.</p>
    <Link className="hero-primary" to="/map">Explore the demo map <span><ArrowUpRight size={17}/></span></Link>
   </div>
   <div className="hero-route" aria-hidden="true">
    <svg viewBox="0 0 500 360" fill="none"><path className="hero-route-shadow" d="M45 295 C 135 282, 160 235, 215 210 S 330 190, 350 110"/><path className="hero-route-path" pathLength="1" d="M45 295 C 135 282, 160 235, 215 210 S 330 190, 350 110"/><circle cx="350" cy="110" r="20"/><circle className="hero-route-center" cx="350" cy="110" r="6"/></svg>
    <span>THE SIDE LANE <small>ILLUSTRATIVE ROUTE</small></span>
   </div>
   <div className="hero-place"><span className="hero-place-icon"><MapPin size={17}/></span><div><strong>Made for Nagpur</strong><small>Starting with Sitabuldi</small></div><Link to="/map" aria-label="Explore the Nagpur demo map"><ArrowUpRight size={17}/></Link></div>
   <div className="hero-groundline"><span>SCROLL TO EXPLORE <i/></span><span>VISUAL CONCEPT · DEMO DATA</span><span>21.1458° N &nbsp; / &nbsp; 79.0882° E</span></div>
   <div className="hero-progress" aria-hidden="true"><span className="hero-progress-fill"/></div>
  </div>
 </section>
}
