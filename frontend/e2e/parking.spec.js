import {test,expect} from '@playwright/test';
test('homepage exposes the simulated neighbourhood map and map-first discovery',async({page})=>{
 await page.route('https://**/*',route=>route.abort());await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:/Find the space/i})).toBeVisible();
 await page.getByRole('button',{name:/Dharampeth/i}).click();
 await expect(page.getByText(/demo zones shown in Dharampeth/i)).toBeVisible();
 await page.getByRole('link',{name:'Open the parking map'}).click();
 await expect(page.getByRole('heading',{name:/Find your space/i})).toBeVisible();
 await expect(page.getByRole('link',{name:/Explore the story/i})).toBeVisible();
});
test('visitors can report and view their reports without signing in',async({page})=>{
 const zone={id:'guest-zone',name:'Guest Lane',area:'Sadar',lat:21.15,lng:79.08,capacity:4,vehicles:['car'],status:'UNKNOWN',confidence_label:'UNVERIFIED',explanation:'No fresh community reports.'};
 await page.route('**/api/v1/auth/guest',route=>route.fulfill({json:{access_token:'guest-token'}}));
 await page.route('**/api/v1/zones',route=>route.fulfill({json:[zone]}));
 await page.route('**/api/v1/zones/guest-zone/reports',route=>route.fulfill({json:[]}));
 await page.route('**/api/v1/reports/my**',route=>route.fulfill({json:[{id:'r1',zone_id:'guest-zone',zone_name:'Guest Lane',kind:'ZONE_FULL',created_at:'2026-01-01T12:00:00Z'}]}));
 await page.route('**/api/v1/reports',route=>route.fulfill({json:{...zone,status:'FULL'}}));
 await page.goto('/map',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:/Guest Lane/}).click();
 await page.getByLabel('Submit availability report').selectOption('ZONE_FULL');
 await expect(page.getByText(/Report saved/)).toBeVisible();await expect(page).toHaveURL(/\/map/);
 await page.getByRole('link',{name:'My reports'}).click();await expect(page.getByText('Guest Lane')).toBeVisible();await expect(page.getByRole('link',{name:'My reports'})).toHaveAttribute('aria-current','page');await expect(page.getByRole('link',{name:/Explore the story/})).toBeVisible();
 await expect(page.getByRole('heading',{name:/Your reports/})).toBeVisible();
});


test('empty reports show guidance within the shared workspace',async({page})=>{
 await page.route('**/api/v1/auth/guest',route=>route.fulfill({json:{access_token:'guest-token'}}));
 await page.route('**/api/v1/reports/my**',route=>route.fulfill({json:[]}));
 await page.goto('/profile',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:/No updates yet/})).toBeVisible();
 await expect(page.getByRole('link',{name:'Find a place'})).toHaveAttribute('href','/map');
 await expect(page.getByRole('link',{name:'My reports'})).toHaveAttribute('aria-current','page');
 await expect(page.getByRole('heading',{name:/How it works/i})).toHaveCount(0);
 await expect(page.getByText('Share what you see')).toBeVisible();
});


test('reports recover from an expired guest session and send the guest token',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('pm_guest_token','expired-guest');localStorage.setItem('pm_token','old-admin-token')});
 let attempts=0;
 await page.route('**/api/v1/auth/guest',route=>route.fulfill({json:{access_token:'new-guest'}}));
 await page.route('**/api/v1/reports/my**',route=>{
  attempts++;const auth=route.request().headers().authorization;
  if(auth==='Bearer expired-guest')return route.fulfill({status:401,json:{detail:'Sign in required'}});
  if(auth==='Bearer new-guest')return route.fulfill({json:[]});
  return route.fulfill({status:401,json:{detail:'Incorrect authorization header'}});
 });
 await page.goto('/profile',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('region',{name:'Sample reports'})).toBeVisible();
 await expect(page.getByText('Could not load your reports')).toHaveCount(0);
 expect(attempts).toBe(2);
});


test('report history pages through results without mixing samples',async({page})=>{
 await page.route('**/api/v1/auth/guest',route=>route.fulfill({json:{access_token:'guest-token'}}));
 await page.route('**/api/v1/reports/my**',route=>{const pageNo=Number(new URL(route.request().url()).searchParams.get('page'));const items=Array.from({length:pageNo===1?6:1},(_,i)=>({id:`${pageNo}-${i}`,zone_id:'z1',zone_name:`Page ${pageNo} place ${i+1}`,kind:'ZONE_FULL',created_at:'2026-01-01T12:00:00Z'}));return route.fulfill({json:{items,total:7,page:pageNo,page_size:6}})});
 await page.goto('/profile',{waitUntil:'domcontentloaded'});
 await expect(page.getByText('Page 1 place 1')).toBeVisible();
 await page.getByRole('button',{name:'Next'}).click();
 await expect(page.getByText('Page 2 place 1')).toBeVisible();
 await expect(page.getByText('Page 1 place 1')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Next'})).toBeDisabled();
 await page.getByRole('button',{name:'Previous'}).click();
 await expect(page.getByText('Page 1 place 1')).toBeVisible();
});
