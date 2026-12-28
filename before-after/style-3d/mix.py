import json,subprocess
def dur(p): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
def build(k,n,s,tempo,END,beds,video,out):
    inp=[];f=[];d=[dur(f'{k}{i:02d}.wav')/tempo[i] for i in range(n)]
    for i in range(n-1): 
        if s[i]+d[i]>s[i+1]-.02: print('OVERLAP',k,i,round(s[i]+d[i]-s[i+1],2))
    print(k,'last ends',round(s[-1]+d[-1],2),'of',END)
    for i in range(n):
        inp+=['-i',f'{k}{i:02d}.wav'];f.append(f'[{i}]atempo={tempo[i]},aresample=48000,adelay={int(s[i]*1000)}:all=1[a{i}]')
    fc=';'.join(f)+';'+''.join(f'[a{i}]' for i in range(n))+f'amix=inputs={n}:normalize=0,highpass=f=80,acompressor=threshold=-20dB:ratio=2:attack=15:release=200,loudnorm=I=-15:TP=-2,aresample=48000,apad,atrim=0:{END}[v]'
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',fc,'-map','[v]','-ac','2',f'{k}voice.wav'],check=True)
    a=[];g=''
    for j,(p,db) in enumerate(beds): a+=['-i',p];g+=f'[{j+1}]volume={db}dB[b{j}];'
    g+='[0]'+''.join(f'[b{j}]' for j in range(len(beds)))+f'amix=inputs={len(beds)+1}:normalize=0:duration=first,alimiter=limit=0.89:level=false[o]'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{k}voice.wav']+a+['-filter_complex',g,'-map','[o]','-ar','48000',f'{k}final.wav'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',video,'-i',f'{k}final.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',f'{k}.mp4'],check=True)
    subprocess.run(['mv',f'{k}.mp4',out],check=True); print(out,dur(out))
L,P='/home/claude/lens/','/home/claude/ref2/'
T=[0,5.6,11.8,17.4,23.4,29.6,35.8,40.6];s=[.05,3.2]
for k in range(1,6):
    a=T[k]+.5;s+=[a,max(T[k]+2.4,a+dur(f'L{2*k:02d}.wav')/1.02+.15)]
s+=[35.9,38.0,40.8]
build('L',15,s,[1.02]*15,46,[(L+'mix.wav',-14)],L+'LENS-poster-reel.mp4',L+'LENS-poster-reel.mp4')
t=json.load(open(P+'tl.json'))
build('P',20,t['s'],[1.07,1.06]+[1.03]*17+[1.02],t['END'],[(P+'music.wav',-17),(P+'sfx.wav',-9)],P+'PHOTO-perfume-reel.mp4',P+'PHOTO-perfume-reel.mp4')
