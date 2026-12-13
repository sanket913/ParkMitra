import {test,expect} from '@playwright/test';
test('shows a route inside the map and closes it',async({page,context})=>{
 await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:21.147,longitude:79.081});
 await page.route('**/api/v1/zones',route=>route.fulfill({json:[{id:'z1',name:'Demo Lane',area:'Sadar',lat:21.15,lng:79.09,capacity:4,vehicles:['car'],status:'UNKNOWN',confidence_label:'UNVERIFIED',explanation:'No fresh reports'}]}));
 await page.route('**/api/v1/zones/z1/reports',route=>route.fulfill({json:[]}));
 await page.route('**/route/v1/driving/**',route=>route.fulfill({json:{code:'Ok',routes:[{distance:1200,duration:300,geometry:{coordinates:[[79.081,21.147],[79.09,21.15]]},legs:[{steps:[{distance:1200,name:'Main Road',maneuver:{type:'depart',location:[79.081,21.147]}},{distance:0,maneuver:{type:'arrive',location:[79.09,21.15]}}]}]}]}}));
 await page.goto('/map');await page.getByRole('button',{name:/Demo Lane/}).click();await page.getByRole('button',{name:'Show directions'}).click();
 await expect(page.getByRole('region',{name:'Directions'})).toContainText('5 min');
 await expect(page.getByRole('region',{name:'Directions'})).toContainText('Start on Main Road');
 await expect(page.locator('.leaflet-overlay-pane path').first()).toBeVisible();
 await expect(page.locator('.route-turn-label')).toHaveCount(2);
 await page.getByRole('button',{name:/Start on Main Road/}).click();
 await expect(page.getByRole('button',{name:/Start on Main Road/})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:/Full route/}).click();
 await page.getByRole('button',{name:/My location/}).click();
 await page.getByRole('button',{name:'End directions'}).click();await expect(page.getByRole('region',{name:'Directions'})).toHaveCount(0);
});

test('parking markers preview on hover and open details on click',async({page})=>{
 const zone={id:'hover-zone',name:'Maple Lane',area:'Sadar',lat:21.148,lng:79.079,capacity:8,vehicles:['car'],status:'UNKNOWN',confidence_label:'UNVERIFIED',explanation:'No fresh reports.'};
 await page.route('**/api/v1/zones',route=>route.fulfill({json:[zone]}));
 await page.route('**/api/v1/zones/hover-zone/reports',route=>route.fulfill({json:[]}));
 await page.goto('/map',{waitUntil:'domcontentloaded'});
 const marker=page.locator('.map-area .leaflet-marker-icon[title="Maple Lane"]');
 await marker.hover();await expect(page.locator('.parking-marker-popup')).toContainText('Maple Lane');await expect(page.locator('.parking-marker-popup')).toContainText('8 spaces');
 await page.getByLabel('Search parking locations').hover();await expect(page.locator('.parking-marker-popup')).toHaveCount(0);
 await marker.click();await expect(page.locator('.detail h2')).toHaveText('Maple Lane');
});
