import sys,subprocess,os,time
from playwright.sync_api import sync_playwright
ARGS=['--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-background-networking','--disable-sync','--no-first-run','--disable-component-update']
def page(p,q=''):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS); g=b.new_page(viewport={'width':1080,'height':1920})
    g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:print('LOG',m.text) if m.type in('error','warning') else None)
    g.goto('file://'+os.path.abspath('index.html')+q); g.wait_for_function('window.uiReady===true',timeout=120000); return b,g
with sync_playwright() as p:
    mode=sys.argv[1]; q=os.environ.get('Q','')
    b,g=page(p,q)
    if mode=='still':
        for t in sys.argv[2:]:
            t0=time.time(); g.evaluate(f'render({t})'); t1=time.time(); g.screenshot(path=f'st/{t}.jpg',type='jpeg',quality=88); print(t,'render %.2fs shot %.2fs'%(t1-t0,time.time()-t1),flush=True)
    else:
        a,z,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','format=yuv420p','-c:v','libx264','-crf','16','-preset','veryfast','-threads','1','tmp_'+o],stdin=subprocess.PIPE)
        t0=time.time()
        for i in range(a,z):
            g.evaluate(f'render({i/30})'); ff.stdin.write(g.screenshot(type='jpeg',quality=92))
            if (i-a)%60==0: print(o,i,'%.2fs/f'%((time.time()-t0)/(i-a+1)),flush=True)
        ff.stdin.close(); assert ff.wait()==0; os.rename('tmp_'+o,o)
    b.close()
