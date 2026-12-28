import os
R=lambda f:open(f).read()
s=R('shell.html')
for k,v in dict(TAIL=R('tail.html'),DATA=R('data.txt').strip(),ARTL=R('art.txt').strip(),ENGINE=R('engine.js').split('if(typeof module')[0],SLEEVE=R('sleeve.js'),APP=R('app.js').replace('@@SETUP@@',R('setup.js')).replace('@@FIND@@',R('find.js')).replace('@@VIEWS@@',R('views.js')).replace('@@CLOUDUI@@',R('share.js')+R('cloud-ui.js')).replace('@@FB@@',(R('fb.json').strip() if os.path.exists('fb.json') else 'null'))).items():s=s.replace('@@'+k+'@@',v)
assert '@@' not in s;open('index.html','w').write(s);print(len(s)//1024,'KB')
