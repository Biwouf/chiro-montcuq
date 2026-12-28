"""Application WSGI du Centre Chiropratique Montcuq. Python 3.10+."""
import json, mimetypes, os, re, smtplib, ssl, threading, time
from pathlib import Path
from email.message import EmailMessage
from urllib.parse import parse_qs

root = Path(__file__).parent / 'public'
files = {'/' + p.relative_to(root).as_posix():p for p in root.rglob('*') if p.is_file()}
files.update({'/' + p.stem:p for p in root.glob('*.html')})
files['/'] = root/'index.html'
env = os.environ
enabled = all(env.get(k) for k in ('SMTP_HOST','SMTP_USER','SMTP_PASSWORD','MAIL_FROM','MAIL_TO'))
lock = threading.Lock()
recent = []

def mail(fields):
    msg = EmailMessage()
    msg['From'] = env['MAIL_FROM']
    msg['To'] = env['MAIL_TO']
    msg['Reply-To'] = fields['email']
    msg['Subject'] = 'Formulaire du cabinet de Montcuq'
    msg.set_content('\n'.join(k.capitalize()+' : '+fields.get(k,'') for k in
                             ('nom','prenom','email','telephone','sujet','message')))
    with smtplib.SMTP_SSL(env['SMTP_HOST'], int(env.get('SMTP_PORT','465')),
                          timeout=12, context=ssl.create_default_context()) as server:
        server.login(env['SMTP_USER'],env['SMTP_PASSWORD'])
        server.send_message(msg)

def application(req, start):
    path = req.get('PATH_INFO','/')
    method = req['REQUEST_METHOD']
    def reply(status, data, mime='application/json'):
        body = data if isinstance(data,bytes) else json.dumps(data).encode()
        start(status,[('Content-Type',mime),('Content-Length',str(len(body))),
                      ('X-Content-Type-Options','nosniff'),('Cache-Control','no-store'),
                      ('Referrer-Policy','strict-origin-when-cross-origin')])
        return [] if method=='HEAD' else [body]
    if method in ('GET','HEAD'):
        if path=='/configuration.json':
            return reply('200 OK',dict(routes=True,contact=enabled))
        if path in files:
            p = files[path]
            return reply('200 OK',p.read_bytes(),mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
        return reply('404 Not Found',{})
    if path!='/contact' or method!='POST':
        return reply('405 Method Not Allowed',{})
    if not enabled:
        return reply('503 Service Unavailable',dict(sent=False))
    if req.get('HTTP_X_CONTACT')!='1' or req.get('HTTP_SEC_FETCH_SITE','same-origin')!='same-origin':
        return reply('403 Forbidden',{})
    try:
        n = int(req.get('CONTENT_LENGTH','0'))
        if not 0<n<=50000: raise ValueError()
        fields = {k:v[0].strip() for k,v in parse_qs(req['wsgi.input'].read(n).decode(),max_num_fields=8).items()}
        if not all(fields.get(k) for k in ('nom','email','sujet','message')): raise ValueError()
        if not re.fullmatch(r'[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}',fields['email']): raise ValueError()
        if any(len(v)>(4000 if k=='message' else 160) for k,v in fields.items()): raise ValueError()
    except (ValueError,TypeError):
        return reply('400 Bad Request',dict(sent=False))
    with lock:
        now = time.monotonic()
        recent[:] = [v for v in recent if now-v<60]
        if len(recent)>=6: return reply('429 Too Many Requests',dict(sent=False))
        recent.append(now)
    try:
        mail(fields)
    except (OSError,ValueError,smtplib.SMTPException):
        return reply('502 Bad Gateway',dict(sent=False))
    return reply('200 OK',dict(sent=True))

if __name__ == '__main__':
    from wsgiref.simple_server import make_server
    with make_server('127.0.0.1',8080,application) as server:
        print('http://127.0.0.1:8080/')
        server.serve_forever()
