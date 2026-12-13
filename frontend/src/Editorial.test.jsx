// @vitest-environment jsdom
import React from 'react';
import {describe,it,expect,vi} from 'vitest';
import {render,screen,waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {Community,Impact,Profile} from './Editorial.jsx';
vi.mock('react-leaflet',()=>({MapContainer:()=>null,TileLayer:()=>null,Marker:()=>null,Popup:()=>null,useMap:()=>({flyTo:()=>{}})}));
describe('PARKMITRA public and driver experience',()=>{
 it('explains that QR scanning does not verify a vacancy',()=>{render(<MemoryRouter><Community/></MemoryRouter>);expect(screen.getByText(/does not verify a vacancy/i)).toBeTruthy()});
 it('labels counts as demo data and derives them from the API',async()=>{const request=vi.fn().mockResolvedValue([{area:'Sitabuldi',capacity:12},{area:'Sitabuldi',capacity:8}]);render(<Impact request={request}/>);await waitFor(()=>expect(screen.getByText('20')).toBeTruthy());expect(screen.getByText(/no real-world impact is claimed/i)).toBeTruthy()});
 it('renders browser report history',async()=>{const request=vi.fn(path=>Promise.resolve(path==='/auth/me'?{email:'driver@parkmitra.demo',role:'driver'}:[{id:'1',zone_name:'Demo Lane',kind:'ZONE_FULL',created_at:'2026-12-12T10:00:00Z'}]));render(<MemoryRouter><Profile request={request}/></MemoryRouter>);expect(await screen.findByText('Demo Lane')).toBeTruthy();expect(screen.getByText('Zone full')).toBeTruthy()});
});
