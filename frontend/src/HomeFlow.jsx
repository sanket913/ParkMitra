import ScrollCar from './ScrollCar.jsx';
﻿import React,{useEffect,useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export default function HomeFlow({children}){
 const root=useRef(null),world=useRef(null),progress=useRef(null);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const context=gsap.context(()=>{
   gsap.fromTo(world.current,{scale:1.18,xPercent:-4,yPercent:1},{scale:1.27,xPercent:-7,yPercent:3,ease:'none',scrollTrigger:{trigger:'.home-content-start',start:'top bottom',endTrigger:root.current,end:'bottom bottom',scrub:1}});
   gsap.utils.toArray('.home-reveal').forEach((el,i)=>{
    gsap.fromTo(el,{y:i%2===0?72:48},{y:0,ease:'none',scrollTrigger:{trigger:el,start:'top 95%',end:'top 43%',scrub:.7}});
   });
   gsap.fromTo('.home-route-draw',{strokeDashoffset:1000},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.home-content-start',start:'top bottom',endTrigger:root.current,end:'bottom bottom',scrub:1}});
   gsap.to('.home-city-word',{xPercent:-18,rotation:-4,ease:'none',scrollTrigger:{trigger:'.home-content-start',start:'top bottom',endTrigger:root.current,end:'bottom bottom',scrub:1}});
   ScrollTrigger.create({trigger:root.current,start:'top top',end:'bottom bottom',onUpdate:self=>{if(progress.current)progress.current.style.transform=`scaleY(${self.progress})`}});
  },root);
  return()=>context.revert();
 },[]);
 return <main className="home-flow" ref={root}>
  <div className="home-atmosphere" aria-hidden="true"><div className="home-world" ref={world}/><div className="home-veil"/><div className="home-city-word">NAGPUR<br/>IN MOTION</div><svg className="home-route-art" viewBox="0 0 1000 900" preserveAspectRatio="xMidYMid slice"><path className="home-route-ghost" d="M1120 62 C 700 30, 1000 310, 610 350 S 170 460, 420 590 S 820 740, 570 980"/><path className="home-route-draw" pathLength="1000" d="M1120 62 C 700 30, 1000 310, 610 350 S 170 460, 420 590 S 820 740, 570 980"/><circle cx="610" cy="350" r="10"/><circle cx="420" cy="590" r="10"/></svg><div className="home-route-label">THE CITY IS MOVING <span>✳</span> SO ARE WE</div></div>
  <ScrollCar container={root}/><div className="home-flow-rail" aria-hidden="true"><span ref={progress}/></div>
  {children}
 </main>
}
