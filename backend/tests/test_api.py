import os
import tempfile
from pathlib import Path
os.environ['DATABASE_URL'] = 'sqlite:///' + (Path(tempfile.mkdtemp(prefix='parkmitra-tests-')) / 'test.db').as_posix()
import pytest
from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)

@pytest.fixture(autouse=True)
def isolate_rate_limit_buckets():
    from app.main import _requests
    _requests.clear()
    yield
    _requests.clear()

def login(email):
    r=client.post('/api/v1/auth/login',json={'email':email,'password':'parkmitra-demo'})
    assert r.status_code == 200
    return {'Authorization':'Bearer '+r.json()['access_token']}

def test_discovery_and_admin_authorization():
    zones=client.get('/api/v1/zones').json()
    assert zones and all(z['approval']=='approved' and z['demo'] for z in zones)
    assert client.get('/api/v1/admin/overview').status_code == 401
    assert client.get('/api/v1/admin/overview',headers=login('driver@parkmitra.demo')).status_code == 403

def test_report_and_duplicate():
    zone=client.get('/api/v1/zones').json()[0]
    headers=login('driver@parkmitra.demo')
    payload={'zone_id':zone['id'],'kind':'ZONE_FULL'}
    r=client.post('/api/v1/reports',json=payload,headers=headers)
    assert r.status_code==200
    assert r.json()['status']=='CONFLICTING'
    assert client.post('/api/v1/reports',json=payload,headers=headers).status_code==409

def test_pending_approval():
    h=login('admin@parkmitra.demo')
    r=client.post('/api/v1/admin/zones',headers=h,json={'name':'Test Lane','area':'Sitabuldi','lat':21.15,'lng':79.08,'capacity':4,'vehicles':'car','evidence':'Demo'})
    assert r.status_code==200
    zid=r.json()['id']
    assert client.get('/api/v1/zones/'+zid).status_code==404
    assert client.post('/api/v1/admin/zones/'+zid+'/approve',headers=h,json={'evidence':'Demo review evidence'}).status_code==200
    assert client.get('/api/v1/zones/'+zid).status_code==200

def test_stale_reports_are_unknown_and_excluded_from_recommendations():
    from datetime import datetime, timedelta
    from sqlalchemy import select
    from app.main import SessionLocal, Report
    zone=client.get('/api/v1/zones').json()[0]
    with SessionLocal() as db:
        for report in db.scalars(select(Report).where(Report.zone_id==zone['id'])):
            report.created_at=datetime.utcnow()-timedelta(days=1)
        db.commit()
    assert client.get('/api/v1/zones/'+zone['id']).json()['status']=='UNKNOWN'
    assert zone['id'] not in [z['id'] for z in client.get('/api/v1/zones/recommended').json()]


def test_report_broadcasts_to_connected_client():
    zone=client.get('/api/v1/zones').json()[0]
    with client.websocket_connect('/api/v1/ws/zones') as ws:
        result=client.post('/api/v1/reports',headers=login('driver@parkmitra.demo'),json={'zone_id':zone['id'],'kind':'SPACE_AVAILABLE'})
        assert result.status_code == 200
        event=ws.receive_json()
        assert event['type']=='zone_updated' and event['zone']['id']==zone['id']

def test_qr_authentication_and_assistant():
    from jose import jwt
    from app.main import SECRET
    zone=client.get('/api/v1/zones').json()[0]
    qr=client.get('/api/v1/admin/zones/'+zone['id']+'/qr',headers=login('admin@parkmitra.demo'))
    assert qr.status_code==200 and qr.content.startswith(b'\x89PNG')
    assert client.get('/api/v1/admin/zones/'+zone['id']+'/qr').status_code==401
    signed=jwt.encode({'sub':zone['id'],'purpose':'zone-report'},SECRET,algorithm='HS256')
    assert client.get('/api/v1/qr/resolve',params={'token':signed}).json()['id']==zone['id']
    assert client.get('/api/v1/qr/resolve',params={'token':signed+'bad'}).status_code==404
    result=client.post('/api/v1/intelligence/assistant',json={'text':'मुझे सीताबर्डी में कार पार्किंग चाहिए','language':'hi'})
    assert result.status_code==200 and result.json()['area']=='Sitabuldi'
    assert all(z['area']=='Sitabuldi' and 'car' in z['vehicles'] for z in result.json()['zones'])

def test_scheduled_expiry_broadcasts_transition(monkeypatch):
    import asyncio
    from datetime import datetime, timedelta
    from sqlalchemy import select
    import app.main as main
    zone=client.get('/api/v1/zones').json()[1]
    events=[]
    async def capture(event): events.append(event)
    monkeypatch.setattr(main,'broadcast',capture)
    asyncio.run(main.expire_reports_once())
    with main.SessionLocal() as db:
        for report in db.scalars(select(main.Report).where(main.Report.zone_id==zone['id'])):
            report.created_at=datetime.utcnow()-timedelta(days=1)
        db.commit()
    asyncio.run(main.expire_reports_once())
    assert any(e['zone']['id']==zone['id'] and e['zone']['status']=='UNKNOWN' for e in events)
    events.clear();asyncio.run(main.expire_reports_once());assert not events

def test_admin_analytics_access():
    assert client.get('/api/v1/admin/analytics').status_code==401
    result=client.get('/api/v1/admin/analytics',headers=login('admin@parkmitra.demo'))
    assert result.status_code==200 and result.json()['demo'] is True
    assert isinstance(result.json()['areas'],list)

def test_production_rejects_development_secret():
    import subprocess, sys
    env=os.environ.copy()
    env.update(APP_ENV='production', JWT_SECRET='development-only-change-me', CORS_ORIGINS='https://example.com')
    result=subprocess.run([sys.executable,'-c','import app.main'],env=env,capture_output=True,text=True)
    assert result.returncode != 0 and 'JWT_SECRET' in result.stderr

def test_report_history_requires_login_and_only_returns_own_reports():
    assert client.get('/api/v1/reports/my').status_code==401
    driver=login('driver@parkmitra.demo')
    reporter=login('reporter@parkmitra.demo')
    driver_reports=client.get('/api/v1/reports/my',headers=driver).json()
    if not driver_reports:
        zone=client.get('/api/v1/zones').json()[0]
        assert client.post('/api/v1/reports',headers=driver,json={'zone_id':zone['id'],'kind':'SPACE_OCCUPIED'}).status_code==200
        driver_reports=client.get('/api/v1/reports/my',headers=driver).json()
    reporter_reports=client.get('/api/v1/reports/my',headers=reporter).json()
    assert driver_reports and reporter_reports
    assert not set(r['id'] for r in driver_reports).intersection(r['id'] for r in reporter_reports)

def test_independent_report_review_and_duplicate_prevention():
    from jose import jwt
    from sqlalchemy import select
    from app.main import SECRET, SessionLocal, User
    with SessionLocal() as db:
        driver=db.scalar(select(User).where(User.email=='driver@parkmitra.demo'))
        reporter=db.scalar(select(User).where(User.email=='reporter@parkmitra.demo'))
        driver_token=jwt.encode({'sub':driver.id},SECRET,algorithm='HS256')
        reporter_token=jwt.encode({'sub':reporter.id},SECRET,algorithm='HS256')
    zones=client.get('/api/v1/zones').json()
    target=next(z for z in zones if z['name']=='Metro Side Lane')
    report=client.get('/api/v1/zones/'+target['id']+'/reports').json()[0]
    url='/api/v1/reports/'+report['id']+'/confirm'
    assert client.post(url,headers={'Authorization':'Bearer '+reporter_token}).status_code==403
    response=client.post(url,headers={'Authorization':'Bearer '+driver_token})
    assert response.status_code==200 and '1 confirming reviewer' in response.json()['explanation']
    assert client.post(url,headers={'Authorization':'Bearer '+driver_token}).status_code==409

def test_moderation_excludes_report_without_deleting_it():
    from jose import jwt
    from sqlalchemy import select
    from app.main import SECRET, ADMIN_SESSION_EPOCH, SessionLocal, User
    with SessionLocal() as db:
        user=db.scalar(select(User).where(User.email=='admin@parkmitra.demo'))
        token=jwt.encode({'sub':user.id,'admin_session_epoch':ADMIN_SESSION_EPOCH},SECRET,algorithm='HS256')
    headers={'Authorization':'Bearer '+token}
    zone=next(z for z in client.get('/api/v1/zones').json() if z['name']=='Metro Side Lane')
    report=client.get('/api/v1/zones/'+zone['id']+'/reports').json()[0]
    path='/api/v1/admin/reports/'+report['id']+'/exclude'
    assert client.post(path,json={'evidence':'Duplicate observation'},headers={'Authorization':'Bearer bad'}).status_code==401
    result=client.post(path,json={'evidence':'Duplicate observation'},headers=headers)
    assert result.status_code==200 and result.json()['status']=='UNKNOWN'
    assert report['id'] not in [r['id'] for r in client.get('/api/v1/zones/'+zone['id']+'/reports').json()]
    assert any(r['id']==report['id'] and r['excluded'] for r in client.get('/api/v1/admin/reports',headers=headers).json())


def test_approval_and_rejection_broadcast_changes(monkeypatch):
    import app.main as main
    events=[]
    async def capture(event): events.append(event)
    monkeypatch.setattr(main, 'broadcast', capture)
    headers=login('admin@parkmitra.demo')
    created=client.post('/api/v1/admin/zones',headers=headers,json={'name':'Broadcast Lane','area':'Sadar','lat':21.15,'lng':79.08,'capacity':4,'vehicles':'car','evidence':'Demo'}).json()
    for action in ('approve','reject'):
        response=client.post('/api/v1/admin/zones/'+created['id']+'/'+action,headers=headers,json={'evidence':'Demonstration review'})
        assert response.status_code==200
        assert events[-1]['type']=='zone_updated' and events[-1]['zone']['id']==created['id']
    assert events[-1]['zone']['approval']=='rejected'


def test_guest_report_and_history_without_login():
    guest=client.post('/api/v1/auth/guest')
    assert guest.status_code==200
    headers={'Authorization':'Bearer '+guest.json()['access_token']}
    zone=client.get('/api/v1/zones').json()[0]
    payload={'zone_id':zone['id'],'kind':'PARKING_BLOCKED'}
    assert client.post('/api/v1/reports',headers=headers,json=payload).status_code==200
    assert client.post('/api/v1/reports',headers=headers,json=payload).status_code==409
    history=client.get('/api/v1/reports/my',headers=headers)
    assert history.status_code==200 and any(r['zone_id']==zone['id'] for r in history.json())
    assert client.get('/api/v1/admin/overview',headers=headers).status_code==403
    assert client.get('/api/v1/admin/overview').status_code==401


def test_admin_session_expires_when_backend_restarts(monkeypatch):
    import app.main as main
    headers=login('admin@parkmitra.demo')
    assert client.get('/api/v1/auth/me',headers=headers).status_code==200
    assert client.get('/api/v1/admin/overview',headers=headers).status_code==200
    monkeypatch.setattr(main,'ADMIN_SESSION_EPOCH','new-backend-instance')
    assert client.get('/api/v1/auth/me',headers=headers).status_code==401
    assert client.get('/api/v1/admin/overview',headers=headers).status_code==401
    assert client.get('/api/v1/admin/overview',headers=login('admin@parkmitra.demo')).status_code==200


def test_report_history_pagination_is_user_scoped_and_stable():
    from datetime import datetime, timedelta
    from jose import jwt
    from app.main import SECRET, SessionLocal, Report
    guest=client.post('/api/v1/auth/guest').json()['access_token']
    other=client.post('/api/v1/auth/guest').json()['access_token']
    uid=jwt.decode(guest,SECRET,algorithms=['HS256'])['sub']
    other_id=jwt.decode(other,SECRET,algorithms=['HS256'])['sub']
    zone=client.get('/api/v1/zones').json()[0]
    with SessionLocal() as db:
        for i in range(13):
            db.add(Report(zone_id=zone['id'],user_id=uid,kind='ZONE_FULL',created_at=datetime.utcnow()-timedelta(minutes=i)))
        db.add(Report(zone_id=zone['id'],user_id=other_id,kind='ZONE_FULL'))
        db.commit()
    headers={'Authorization':'Bearer '+guest}
    first=client.get('/api/v1/reports/my?page=1&page_size=6',headers=headers).json()
    last=client.get('/api/v1/reports/my?page=3&page_size=6',headers=headers).json()
    assert first['total']==13 and len(first['items'])==6 and len(last['items'])==1
    assert not {r['id'] for r in first['items']}.intersection(r['id'] for r in last['items'])
    assert client.get('/api/v1/reports/my?page=0',headers=headers).status_code==422

def test_nearby_assistant_distance_status_and_validation(monkeypatch):
    monkeypatch.delenv('GEMINI_API_KEY', raising=False)
    zone=client.get('/api/v1/zones').json()[0]
    response=client.post('/api/v1/intelligence/nearby',json={'text':'car parking nearby','lat':zone['lat'],'lng':zone['lng']})
    assert response.status_code==200
    body=response.json()
    assert body['ai_used'] is False and body['distance_type']=='straight_line'
    assert body['zones'][0]['distance_km']==0 and all(z['distance_km']<=50 and 'car' in z['vehicles'] for z in body['zones'])
    assert all(z['status'] in ('UNKNOWN','FULL','REPORTED AVAILABLE','CONFLICTING') for z in body['zones'])
    assert client.post('/api/v1/intelligence/nearby',json={'text':'nearby','lat':100,'lng':0}).status_code==422
    distant=client.post('/api/v1/intelligence/nearby',json={'text':'nearby','lat':0,'lng':0}).json()
    assert distant['outside_radius'] is True and len(distant['zones'])==1 and distant['zones'][0]['distance_km']>50


def test_nearby_gemini_intent_and_fallback(monkeypatch):
    import app.main as main
    monkeypatch.setenv('GEMINI_API_KEY','test-key')
    class Response:
        def raise_for_status(self): pass
        def json(self): return {'candidates':[{'content':{'parts':[{'text':'{"vehicle":"two-wheeler"}'}]}}]}
    def fake_post(url,**kwargs):
        assert kwargs['headers']['x-goog-api-key']=='test-key'
        assert 'lat' not in str(kwargs['json'])
        return Response()
    monkeypatch.setattr(main.httpx,'post',fake_post)
    assert main.nearby_intent('parking for a scooter')==('two-wheeler',True)
    def failure(*args,**kwargs): raise main.httpx.ConnectError('offline')
    monkeypatch.setattr(main.httpx,'post',failure)
    assert main.nearby_intent('bike nearby')==('two-wheeler',False)


def test_general_chat_and_fallback(monkeypatch):
    import app.main as main
    monkeypatch.delenv('GEMINI_API_KEY',raising=False)
    result=client.post('/api/v1/intelligence/chat',json={'text':'How do reports work?'})
    assert result.status_code==200 and result.json()['ai_used'] is False
    monkeypatch.setenv('GEMINI_API_KEY','test-key')
    class Response:
        def raise_for_status(self): pass
        def json(self): return {'candidates':[{'content':{'parts':[{'text':'Reports are community updates and do not guarantee availability.'}]}}]}
    monkeypatch.setattr(main.httpx,'post',lambda *args,**kwargs:Response())
    result=client.post('/api/v1/intelligence/chat',json={'text':'How do reports work?','history':['What is PARKMITRA?']})
    assert result.status_code==200 and result.json()['ai_used'] is True and 'community' in result.json()['reply']


def test_city_demo_zones_are_idempotent_and_not_reported_as_available():
    from app.main import SessionLocal, seed_city_demo_zones, CITY_DEMO_ZONES
    with SessionLocal() as db:
        seed_city_demo_zones(db)
        seed_city_demo_zones(db)
    zones=client.get('/api/v1/zones').json()
    ids=[z['id'] for z in zones]
    assert all(ids.count(zone[0])==1 for zone in CITY_DEMO_ZONES)
    assert len({z['area'] for z in zones}) >= 10
    assert all(z['status']=='UNKNOWN' for z in zones if z['id'] in {entry[0] for entry in CITY_DEMO_ZONES})
