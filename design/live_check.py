# Copies the game the way the site's pull-experiments script does (without design/, *.md and so on), then starts it, plays a little and opens every file.
import functools,http.server,os,re,shutil,sys,tempfile,threading
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out=tempfile.mkdtemp()+'/game'
skip=re.compile(r'^(\.git.*|.*\.md|design|package(-lock)?\.json|node_modules|.*\.test\.m?js)$')
shutil.copytree(root,out,ignore=lambda d,names:[n for n in names if skip.match(n)])
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=out)); threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/'; bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for path,name in [('','Play the demo'),('?full','New game')]:
        c=b.new_page(); c.on('pageerror',lambda e:bad.append(str(e)[:200])); c.on('response',lambda r:bad.append(f'{r.status} {r.url}') if r.status>=400 and 'favicon' not in r.url else None)
        c.goto(base+path); c.get_by_role('button',name=name).click()
        try: c.wait_for_selector('.pad.run',timeout=20000); print(name,'starts')
        except Exception: bad.append(name+' does not start')
        if path: n=c.evaluate("async()=>{const {CHAPTERS,default:w}=await import('./world/index.js');let n=0;for(const q of CHAPTERS.flatMap(a=>a.list)){await w.load(q.place);n++}return n}"); print(n,'starting points load')
        c.close()
print('\n'.join(bad) or 'All good'); sys.exit(bool(bad))
