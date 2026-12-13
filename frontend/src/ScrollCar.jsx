import React,{useEffect,useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// The road is decorative; scrolling controls the position, never a real route.
export default function ScrollCar({container}){
 const svg=useRef(null),path=useRef(null),car=useRef(null),bay=useRef(null),lights=useRef(null),cues=useRef([]);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const motion={progress:0};
  // Anchor the starting point to the story link, even on smaller screens.
  const setRoute=()=>{
   if(!svg.current||!path.current)return;
   const link=document.querySelector('.hero-secondary'),stage=document.querySelector('.hero-stage');
   if(!link||!stage)return;
   const bounds=svg.current.getBoundingClientRect(),anchor=link.getBoundingClientRect(),stageBounds=stage.getBoundingClientRect();
   if(!bounds.width||!bounds.height)return;
   const isNarrow=anchor.right+120>bounds.width;
   const x=Math.max(100,Math.min(900,(isNarrow?bounds.width-65:anchor.right+70)/bounds.width*1000));
   const anchorY=anchor.top-stageBounds.top+(isNarrow?-60:anchor.height/2);
   const y=Math.max(65,Math.min(690,(anchorY-bounds.top)/bounds.height*800));
   path.current.setAttribute('d',`M${x} ${y} C${Math.min(x+180,970)} ${y} 760 515 760 360 C760 250 380 250 380 410 C380 550 850 610 850 700 L850 748`);
  };
  const update=()=>{
   if(!svg.current||!path.current||!car.current)return;
   const length=path.current.getTotalLength();
   // A short ignition beat lets the headlights come on before the car moves.
   const drive=Math.max(0,(motion.progress-.012)/.988);
   const distance=drive*length;
   const point=path.current.getPointAtLength(distance);
   const before=path.current.getPointAtLength(Math.max(0,distance-1));
   const after=path.current.getPointAtLength(Math.min(length,distance+1));
   const bounds=svg.current.getBoundingClientRect();
   const x=point.x*bounds.width/1000, y=point.y*bounds.height/800;
   const angle=Math.atan2((after.y-before.y)*bounds.height/800,(after.x-before.x)*bounds.width/1000)*180/Math.PI+90;
   car.current.style.transform=`translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${angle}deg)`;
   if(lights.current)lights.current.style.opacity=String(Math.min(1,motion.progress/.01));
   if(bay.current){bay.current.style.opacity=String(Math.max(0,Math.min(1,(drive-.90)/.07)));bay.current.style.transform=`translate(${850*bounds.width/1000}px, ${748*bounds.height/800}px) translate(-50%, -50%)`}
   [.22,.50,.76].forEach((at,i)=>{const cue=cues.current[i];if(!cue)return;const location=path.current.getPointAtLength(at*length);const cueX=location.x*bounds.width/1000, cueY=location.y*bounds.height/800;const offset=cueX>bounds.width*.66?-1:1;cue.style.transform=`translate(${cueX}px, ${cueY}px) translate(${offset===1?'65px':'calc(-100% - 65px)'}, -50%)`;cue.style.opacity=String(Math.max(0,1-Math.abs(drive-at)/.095))});
  };
  setRoute();
  const ctx=gsap.context(()=>{
   gsap.to(motion,{progress:1,ease:'none',onUpdate:update,scrollTrigger:{trigger:container.current,start:'top top',end:'bottom bottom',scrub:.5,invalidateOnRefresh:true,onRefresh:()=>{setRoute();update()}}});
  },container);
  const onResize=()=>{setRoute();update()};
  window.addEventListener('resize',onResize);
  const settle=gsap.delayedCall(1.4,()=>{if(motion.progress<.012){setRoute();update()}});
  update();
  return()=>{window.removeEventListener('resize',onResize);settle.kill();ctx.revert()};
 },[container]);
 return <div className="scroll-car-scene" aria-hidden="true">
  <svg ref={svg} className="scroll-car-road" viewBox="0 0 1000 800" preserveAspectRatio="none"><path ref={path} className="scroll-car-route" d="M300 600 C480 600 760 515 760 360 C760 250 380 250 380 410 C380 550 850 610 850 700 L850 748"/></svg>
  <div ref={bay} className="scroll-car-bay"><span>P</span></div>
  {['Traffic ahead','Check updates','Find a spot'].map((label,i)=><div key={label} ref={el=>{cues.current[i]=el}} className="scroll-car-cue"><span>{['🚦','↻','P'][i]}</span>{label}</div>)}
  <div className="scroll-car-vehicle" ref={car}><div className="scroll-car-lights" ref={lights}><i/><i/></div><img src="/images/scroll-car.png" alt="" draggable="false"/></div>
 </div>
}
