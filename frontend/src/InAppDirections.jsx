import React,{useEffect,useRef,useState} from 'react';
import {CircleMarker,Polyline,Tooltip,useMap} from 'react-leaflet';
import {ArrowUpRight,Crosshair,Map,Navigation,RefreshCw,X} from 'lucide-react';

const ROUTER=(import.meta.env.VITE_ROUTING_URL||'https://router.project-osrm.org').replace(/\/$/,'');
export function locationErrorMessage(error){
 if(error?.code===1)return 'Location permission is off. Allow location for this site in browser settings, turn on device location, and try again.';
 if(error?.code===3)return 'Getting your location took too long. Check your location settings and try again.';
 return 'We could not get your location. Turn on device location, check your connection, and try again.';
}
export function formatDistance(m){return m<1000?`${Math.round(m/10)*10} m`:`${(m/1000).toFixed(1)} km`}
export function stepInstruction(step){
 const m=step.maneuver||{},name=step.name?` onto ${step.name}`:'',mod=m.modifier||'';
 if(m.type==='depart')return `Start${step.name?' on '+step.name:''}`;
 if(m.type==='arrive')return 'Arrive at your destination';
 if(m.type==='roundabout'||m.type==='rotary')return `Enter the roundabout${m.exit?' and take exit '+m.exit:''}${name}`;
 if(m.type==='merge')return `Merge${name}`;
 if(m.type==='fork')return `Keep ${mod||'straight'}${name}`;
 if(m.type==='end of road')return `At the end of the road, turn ${mod||'ahead'}${name}`;
 if(m.type==='turn'||m.type==='new name'||m.type==='continue')return `${mod&&mod!=='straight'?'Turn '+mod:'Continue straight'}${name}`;
 return `Continue${name}`;
}
// Approximate distance from a GPS point to the nearest route segment, in metres.
export function distanceFromRoute(point,points){
 if(!point||!Array.isArray(points)||points.length<2)return Infinity;
 const scaleLat=111320,scaleLng=111320*Math.cos(point[0]*Math.PI/180);let closest=Infinity;
 for(let i=1;i<points.length;i++){
  const a=[(points[i-1][1]-point[1])*scaleLng,(points[i-1][0]-point[0])*scaleLat],b=[(points[i][1]-point[1])*scaleLng,(points[i][0]-point[0])*scaleLat];
  const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy,t=length?Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dy)/length)):0;
  closest=Math.min(closest,Math.hypot(a[0]+t*dx,a[1]+t*dy));
 }
 return closest;
}
export function distanceBetween(a,b){if(!a||!b)return Infinity;const lat=(a[0]-b[0])*111320,lng=(a[1]-b[1])*111320*Math.cos(a[0]*Math.PI/180);return Math.hypot(lat,lng)}
// Advance only to a nearby route segment, and never backwards along the route.
export function nextRouteStep(position,steps,previous){
 if(steps.length<2)return 0;
 const segment=Math.max(0,previous-1);let best=Infinity,index=segment;
 for(let i=segment;i<Math.min(steps.length-1,segment+3);i++){
  const geometry=steps[i]?.geometry?.coordinates;
  if(!Array.isArray(geometry)||geometry.length<2)continue;
  const distance=distanceFromRoute(position,geometry.map(([lng,lat])=>[lat,lng]));
  if(distance<best){best=distance;index=i}
 }
 return best<70?Math.max(previous,Math.min(index+1,steps.length-1)):Math.max(previous,1);
}
export function useDirections(zone){
 const [navigating,setNavigating]=useState(false),[following,setFollowing]=useState(false),[activeStep,setActiveStep]=useState(0),[arrived,setArrived]=useState(false),[accuracy,setAccuracy]=useState(null);
 const [route,setRoute]=useState(null),[position,setPosition]=useState(null),[loading,setLoading]=useState(false),[rerouting,setRerouting]=useState(false),[error,setError]=useState(''),[trackingError,setTrackingError]=useState(''),[selectedStep,setSelectedStep]=useState(null),[mapView,setMapView]=useState(null);
 const generation=useRef(0),watch=useRef(null),controller=useRef(null),currentRoute=useRef(null),lastReroute=useRef(0),inFlight=useRef(false);
 const stop=()=>{setNavigating(false);setFollowing(false);setActiveStep(0);setArrived(false);setAccuracy(null);generation.current++;controller.current?.abort();controller.current=null;if(watch.current!==null){navigator.geolocation?.clearWatch(watch.current);watch.current=null}currentRoute.current=null;inFlight.current=false;setRoute(null);setPosition(null);setSelectedStep(null);setMapView(null);setLoading(false);setRerouting(false);setError('');setTrackingError('')};
 useEffect(()=>{stop();return()=>{generation.current++;controller.current?.abort();if(watch.current!==null)navigator.geolocation?.clearWatch(watch.current);watch.current=null}},[zone?.id]);
 async function fetchRoute(origin,run,isReroute=false){
  const abort=new AbortController();controller.current=abort;inFlight.current=true;const timeout=setTimeout(()=>abort.abort(),15000);
  try{
   const coordinates=`${origin[1]},${origin[0]};${zone.lng},${zone.lat}`;
   const response=await fetch(`${ROUTER}/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=true`,{signal:abort.signal});
   if(!response.ok)throw Error('Routing service is unavailable. Please try again.');
   const data=await response.json(),found=data.routes?.[0];
   if(data.code!=='Ok'||!found||!Array.isArray(found.geometry?.coordinates)||found.geometry.coordinates.length<2||!Array.isArray(found.legs))throw Error('No driving route was found for this location.');
   const points=found.geometry.coordinates.map(([lng,lat])=>[lat,lng]);
   if(points.some(p=>!p.every(Number.isFinite)))throw Error('The route returned invalid coordinates. Please try again.');
   if(run!==generation.current)return false;
   const next={points,distance:found.distance,duration:found.duration,steps:found.legs.flatMap(leg=>leg.steps||[]),destination:zone.name};
   currentRoute.current=next;setRoute(next);setActiveStep(0);setArrived(false);setSelectedStep(null);setError('');setTrackingError('');return true;
  }catch(e){if(run===generation.current){const message=e.name==='AbortError'?'Routing took too long. Please try again.':e.message||'Could not load a route. Please try again.';if(isReroute)setTrackingError('Could not refresh the route. '+message);else setError(message)}return false}
  finally{clearTimeout(timeout);if(run===generation.current){inFlight.current=false;setLoading(false);setRerouting(false)}}
 }
 function start(){
  stop();
  if(!zone||!Number.isFinite(zone.lat)||!Number.isFinite(zone.lng)){setError('This destination has no valid location.');return}
  if(!window.isSecureContext||!navigator.geolocation){setError('Location requires HTTPS or localhost and a browser that supports location.');return}
  setLoading(true);const run=++generation.current;
  navigator.geolocation.getCurrentPosition(async p=>{
   if(run!==generation.current)return;
   const origin=[p.coords.latitude,p.coords.longitude];setPosition(origin);setAccuracy(p.coords.accuracy);
   const found=await fetchRoute(origin,run);
   if(!found||run!==generation.current)return;
   watch.current=navigator.geolocation.watchPosition(next=>{
    if(run!==generation.current)return;
    const point=[next.coords.latitude,next.coords.longitude];setPosition(point);setAccuracy(next.coords.accuracy);setTrackingError('');
    const accuracy=Number.isFinite(next.coords.accuracy)?next.coords.accuracy:0;
    if(!inFlight.current&&accuracy<100&&Date.now()-lastReroute.current>30000&&distanceFromRoute(point,currentRoute.current?.points)>Math.max(80,accuracy*2)){
     lastReroute.current=Date.now();setRerouting(true);fetchRoute(point,run,true);
    }
   },err=>{if(run===generation.current)setTrackingError(locationErrorMessage(err))},{enableHighAccuracy:true,maximumAge:10000,timeout:30000});
  },err=>{if(run===generation.current){setLoading(false);setError(locationErrorMessage(err))}},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
 }
 useEffect(()=>{if(!navigating||!route||!position||!route.steps.length||(Number.isFinite(accuracy)&&accuracy>80))return;setActiveStep(previous=>nextRouteStep(position,route.steps,previous));},[position,route,navigating,accuracy]);
 useEffect(()=>{if(!navigating||!route||!position||route.steps.length<2||(Number.isFinite(accuracy)&&accuracy>50))return;const end=route.points.at(-1);if(activeStep>=route.steps.length-1&&distanceBetween(position,end)<25)setArrived(true)},[position,route,navigating,activeStep,accuracy]);
 const beginNavigation=()=>{if(!route)return;setNavigating(true);setFollowing(true);setArrived(false);setSelectedStep(null)};
 const recalculate=()=>{if(!position||inFlight.current)return;setRerouting(true);lastReroute.current=Date.now();fetchRoute(position,generation.current,true)};
 const view=(type,index=null)=>{if(type==='location')setFollowing(true);else setFollowing(false);setSelectedStep(type==='step'?index:null);setMapView({type,index,at:Date.now()+Math.random()})};
 return {route,position,loading,rerouting,error,trackingError,start,stop,selectedStep,mapView,view,navigating,following,setFollowing,beginNavigation,recalculate,activeStep,arrived};
}
export function RouteLayers({directions}){
 const {route,position,mapView,selectedStep,view,navigating,following,setFollowing,activeStep}=directions,map=useMap();
 useEffect(()=>{if(route?.points.length&&!navigating)map.fitBounds(route.points,{padding:[55,55],maxZoom:16})},[route,map]);
 useEffect(()=>{if(!route||!mapView)return;if(mapView.type==='overview')map.fitBounds(route.points,{padding:[55,55],maxZoom:16});if(mapView.type==='location'&&position)map.flyTo(position,Math.max(map.getZoom(),16),{duration:.6});if(mapView.type==='step'){const point=route.steps[mapView.index]?.maneuver?.location;if(point)map.flyTo([point[1],point[0]],Math.max(map.getZoom(),16),{duration:.6})}},[mapView,map]);
 useEffect(()=>{if(navigating&&following&&position)map.flyTo(position,Math.max(map.getZoom(),16),{duration:.65})},[position,navigating,following,map]);
 useEffect(()=>{const onDrag=()=>setFollowing(false);map.on('dragstart',onDrag);return()=>map.off('dragstart',onDrag)},[map,setFollowing]);
 return <>{route&&<><Polyline positions={route.points} pathOptions={{color:'#fff9e9',weight:12,opacity:.95}}/><Polyline positions={route.points} pathOptions={{color:'#ef9f2c',weight:6,opacity:1}}/>{route.steps.map((step,i)=>{const point=step.maneuver?.location;if(!point)return null;return <CircleMarker key={i} center={[point[1],point[0]]} radius={(selectedStep===i||(navigating&&activeStep===i))?12:9} pathOptions={{color:'#fff9e9',weight:3,fillColor:(selectedStep===i||(navigating&&activeStep===i))?'#f3a632':'#184d36',fillOpacity:1}} eventHandlers={{click:()=>view('step',i)}}><Tooltip permanent direction="center" className="route-turn-label">{i+1}</Tooltip></CircleMarker>})}</>}{position&&<><CircleMarker center={position} radius={14} pathOptions={{color:'#fff',weight:3,fillColor:'#246ac2',fillOpacity:.25}}/><CircleMarker center={position} radius={6} pathOptions={{color:'#fff',weight:2,fillColor:'#246ac2',fillOpacity:1}}/></>}</>;
}
export function DirectionsButton({directions}){return <div className="directions-control"><button type="button" className="button dark" onClick={directions.start} disabled={directions.loading}>{directions.loading?'Finding your route…':'Show directions'} <Navigation size={15}/></button>{directions.error&&<p className="directions-error" role="alert">{directions.error}</p>}<small className="routing-privacy">Uses your location and shares it with the routing service.</small></div>}
export function DirectionsPanel({directions}){
 const {route,position,trackingError,selectedStep,view,loading,rerouting,stop,navigating,following,beginNavigation,recalculate,activeStep,arrived}=directions;if(!route)return null;
 return <section className="route-panel" aria-label="Directions"><div className="route-panel-head"><div><span>YOUR CITY JOURNEY &middot; DRIVING</span><h2>Let's get moving.</h2></div><button onClick={stop} aria-label="Close directions"><X size={20}/></button></div>
 <p className="route-destination">YOUR DESTINATION <strong>{route.destination}</strong><small>Demo location</small></p>
 {navigating&&<div className="nav-current" role="status"><span className="nav-current-icon"><Navigation size={22}/></span><div><small>{arrived?'DESTINATION':'NEXT TURN'}</small><strong>{arrived?'You are near your destination':stepInstruction(route.steps[activeStep]||route.steps[0]||{})}</strong><span>{arrived?'Check the location before parking.':'Follow the highlighted route'}</span></div></div>}<div className="route-summary"><div><strong>{Math.max(1,Math.round(route.duration/60))} min</strong><span>{formatDistance(route.distance)} &middot; route estimate</span></div><div className="route-summary-icon" aria-hidden="true"><Navigation size={23}/></div></div>
 <button className={navigating?'nav-start active':'nav-start'} onClick={navigating?stop:beginNavigation}><Navigation size={17}/>{navigating?'End navigation':'Start navigation'}</button>{navigating&&!following&&<p className="nav-follow-hint">Map following paused. Tap My location to resume.</p>}<div className="route-actions"><button onClick={()=>view('overview')}><Map size={14} aria-hidden="true"/> Full route</button><button onClick={()=>view('location')} disabled={!position}><Crosshair size={14} aria-hidden="true"/> My location</button><button onClick={recalculate} disabled={loading||rerouting}><RefreshCw size={14} aria-hidden="true"/> Recalculate</button></div>
 <div className="route-instructions-heading"><div><span>YOUR TURNS</span><h3>One turn at a time.</h3></div><span>{route.steps.length} STEPS</span></div><p className="route-note">Tap a step to see it on the map. Your blue dot updates as you move. If you leave the route, we try to update it automatically.</p>{rerouting&&<p role="status">Updating your route...</p>}{trackingError&&<p role="alert">{trackingError}</p>}
 <ol>{route.steps.map((step,i)=><li key={i} className={(selectedStep===i||(navigating&&activeStep===i))?'active':''}><button onClick={()=>view('step',i)} aria-pressed={selectedStep===i}><span className="route-step-number">{i+1}</span><span className="route-step-copy"><strong>{stepInstruction(step)}</strong><small>{formatDistance(step.distance)}</small></span><span className="route-step-arrow" aria-hidden="true"><ArrowUpRight size={16}/></span></button></li>)}</ol><button className="route-end" onClick={stop}>{navigating?'End navigation':'Close directions'}</button><small>Estimated time without live traffic. Driving route via OSRM; map data &copy; OpenStreetMap contributors. Demo places are not verified parking.</small></section>
}
