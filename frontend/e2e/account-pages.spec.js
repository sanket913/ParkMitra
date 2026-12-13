import {test,expect} from '@playwright/test';

test('admin gateway fills demo credentials and opens the dashboard after login',async({page})=>{
 await page.route('**/api/v1/auth/login',route=>route.fulfill({json:{access_token:'admin-token',role:'admin'}}));
 await page.route('**/api/v1/admin/overview',route=>route.fulfill({json:{approved:0,pending:0,capacity:0,reports:0,zones:[]}}));
 await page.route('**/api/v1/admin/analytics',route=>route.fulfill({json:{limitations:'Demo',hourly_reports:[],status_counts:{},areas:[],audit:[]}}));
 await page.route('**/api/v1/admin/reports',route=>route.fulfill({json:[]}));
 await page.goto('/admin',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/Try the demo admin account/}).click();
 await expect(page.getByLabel('Email address')).toHaveValue('admin@parkmitra.demo');
 await expect(page.getByLabel('Password')).toHaveValue('parkmitra-demo');
 await page.getByRole('button',{name:'Enter dashboard'}).click();
 await expect(page.getByRole('status')).toContainText('ACCESS GRANTED');
 await expect(page.getByRole('heading',{name:/City overview/})).toBeVisible();
});

test('admin gateway rejects a driver account without entering dashboard',async({page})=>{
 await page.route('**/api/v1/auth/login',route=>route.fulfill({json:{access_token:'driver-token',role:'driver'}}));
 await page.goto('/admin',{waitUntil:'domcontentloaded'});await page.getByLabel('Email address').fill('driver@example.com');await page.getByLabel('Password').fill('parkmitra-demo');
 await page.getByRole('button',{name:'Enter dashboard'}).click();
 await expect(page.getByRole('alert')).toContainText('does not have administrator access');
 await expect(page.getByRole('heading',{name:/City overview/})).toHaveCount(0);
});

test('driver workspace keeps admin tools out of navigation',async({page})=>{
 await page.route('**/api/v1/zones',route=>route.fulfill({json:[]}));
 await page.goto('/map',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('link',{name:/city dashboard/i})).toHaveCount(0);
 await expect(page.getByText('Select a parking place to see its details')).toBeVisible();
});


test('admin session survives refresh and can be signed out',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('pm_token','valid-admin'));
 await page.route('**/api/v1/auth/me',route=>route.fulfill({json:{email:'admin@example.com',role:'admin'}}));
 await page.route('**/api/v1/admin/overview',route=>route.fulfill({json:{approved:1,pending:1,capacity:4,reports:0,zones:[{id:'1',name:'Market Lane',area:'Sadar',capacity:4,approval:'approved'},{id:'2',name:'Station Lane',area:'Sitabuldi',capacity:6,approval:'pending'}]}}));
 await page.route('**/api/v1/admin/analytics',route=>route.fulfill({json:{limitations:'Demo',hourly_reports:[],status_counts:{},areas:[],audit:[]}}));
 await page.route('**/api/v1/admin/reports',route=>route.fulfill({json:[]}));
 await page.goto('/admin',{waitUntil:'domcontentloaded'});await expect(page.getByRole('heading',{name:/City overview/})).toBeVisible();
 await page.getByLabel('Search zones').fill('Station');await expect(page.getByText('Station Lane')).toBeVisible();await expect(page.getByText('Market Lane')).toHaveCount(0);
 await page.reload({waitUntil:'domcontentloaded'});await expect(page.getByRole('heading',{name:/City overview/})).toBeVisible();
 await page.getByRole('button',{name:'Sign out'}).click();await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
});

test('expired admin session shows sign in',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('pm_token','previous-server-token'));
 await page.route('**/api/v1/auth/me',route=>route.fulfill({status:401,json:{detail:'Sign in required'}}));
 await page.goto('/admin',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await expect(page.getByRole('heading',{name:/City overview/})).toHaveCount(0);
});

test('admin sign in fits the viewport on desktop and mobile',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const size of [{width:1920,height:865},{width:1366,height:768},{width:390,height:844},{width:390,height:667}]){
  await page.setViewportSize(size);await page.goto('/admin',{waitUntil:'domcontentloaded'});
  const metrics=await page.locator('.admin-gateway').evaluate(el=>({scroll:el.scrollHeight,height:el.clientHeight}));
  expect(metrics.scroll,`${size.width}x${size.height}`).toBeLessThanOrEqual(metrics.height+1);
  await expect(page.getByRole('button',{name:'Enter dashboard'})).toBeInViewport();
  await expect(page.getByRole('button',{name:/Try the demo admin account/})).toBeInViewport();
 }
});

test('admin entrance plays before sign in and can be skipped',async({page})=>{
 await page.goto('/admin',{waitUntil:'domcontentloaded'});
 await expect(page.getByText('Preparing your admin workspace')).toBeVisible();
 await page.getByRole('button',{name:'Skip intro'}).click();
 await expect(page.getByRole('heading',{name:'Welcome back.'})).toBeVisible();
 await expect(page.getByLabel('Email address')).toBeEditable();
});

test('reduced motion shows the admin form immediately',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/admin',{waitUntil:'domcontentloaded'});
 await expect(page.getByText('Preparing your admin workspace')).toHaveCount(0);
 await expect(page.getByLabel('Email address')).toBeEditable();
});
