import {describe,it,expect,vi} from 'vitest';
vi.mock('react-leaflet',()=>({CircleMarker:()=>null,Polyline:()=>null,Tooltip:()=>null,useMap:()=>null}));
import {formatDistance,locationErrorMessage,stepInstruction,distanceFromRoute,nextRouteStep} from './InAppDirections.jsx';
describe('in-app directions',()=>{
 it('explains location permission and timeout',()=>{expect(locationErrorMessage({code:1})).toMatch(/browser settings/i);expect(locationErrorMessage({code:3})).toMatch(/too long/i)});
 it('detects when a position moves away from the route',()=>{const route=[[21.14,79.08],[21.15,79.08]];expect(distanceFromRoute([21.145,79.08],route)).toBeLessThan(1);expect(distanceFromRoute([21.145,79.082],route)).toBeGreaterThan(150);expect(distanceFromRoute([21.145,79.08],[])).toBe(Infinity)});
 it('advances on route without jumping backwards',()=>{const steps=[{geometry:{coordinates:[[79.08,21.14],[79.08,21.15]]}},{geometry:{coordinates:[[79.08,21.15],[79.09,21.15]]}},{maneuver:{type:'arrive'}}];expect(nextRouteStep([21.145,79.08],steps,0)).toBe(1);expect(nextRouteStep([21.15,79.085],steps,1)).toBe(2);expect(nextRouteStep([21.145,79.08],steps,2)).toBe(2)});
 it('formats route distance and turn instructions',()=>{expect(formatDistance(1200)).toBe('1.2 km');expect(stepInstruction({name:'Main Road',maneuver:{type:'turn',modifier:'left'}})).toBe('Turn left onto Main Road');expect(stepInstruction({maneuver:{type:'arrive'}})).toBe('Arrive at your destination')});
});
