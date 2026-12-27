import cv2,numpy as np
im=cv2.imread('/home/claude/hamtat/spruit_sunrise_4k.hdr.jpg'); H,W=im.shape[:2]; print(im.shape)
x0,x1=int(W*165/1600),int(W*965/1600)
a=im[:int(H*0.60),x0:x1].copy()
h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32)
y=np.arange(a.shape[0])[:,None]/H*800
# gula höstträd -> sommargröna
band=((y>325)&(y<402)).astype(np.float32); m=((h[...,0]>8)&(h[...,0]<29)&(h[...,1]>70)).astype(np.float32)*band
m*= np.clip((900-165-np.arange(a.shape[1])[None,:]/a.shape[1]*800)/160,0,1)
m=cv2.GaussianBlur(m,(0,0),2)
h[...,0]=h[...,0]*(1-m)+(38+(h[...,0]-18)*0.6)*m; h[...,1]*=1-0.35*m; h[...,2]*=1-0.30*m
# lugnare, varmare himmel: lägre mättnad
sky=np.clip((372-y)/40,0,1); h[...,1]*=1-0.30*sky; h[...,2]=h[...,2]*(1+0.12*sky)
a=cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
# tunna slöjmoln
rng=np.random.default_rng(4); n=np.zeros(a.shape[:2],np.float32)
for k,(sx,sy) in enumerate([(9,5),(18,10),(40,20),(90,45),(200,90)]):
    n+=cv2.resize(rng.random((sy,sx)).astype(np.float32),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)*0.55**k
n=(n-n.min())/(n.max()-n.min()); c=np.clip((n-0.52)/0.34,0,1)**1.5*np.clip((y-90)/120,0,1)*np.clip((350-y)/60,0,1)*0.5
a=(a*(1-c[...,None])+np.array([225,232,242],np.float32)*c[...,None]).astype(np.uint8)
cv2.imwrite('/home/claude/detektiv/texturer/himmel_kvall.webp',a,[cv2.IMWRITE_WEBP_QUALITY,82]); print(a.shape)
cv2.imwrite('/home/claude/sky.jpg',cv2.resize(a,(1600,1600*a.shape[0]//a.shape[1])))
# vågor: kaklad normalkarta
N=512; g=np.zeros((N,N)); yy,xx=np.mgrid[0:N,0:N]/N*2*np.pi
for i in range(46):
    kx,ky=rng.integers(-14,15),rng.integers(2,22); amp=1/(1+(kx*kx+ky*ky)**0.62); g+=amp*np.sin(kx*xx+ky*yy+rng.random()*6.28)
g/=g.std(); dx=(np.roll(g,-1,1)-np.roll(g,1,1))*2.2; dy=(np.roll(g,-1,0)-np.roll(g,1,0))*2.2
nn=np.dstack([np.ones_like(g),dy,-dx]); nn/=np.linalg.norm(nn,axis=2,keepdims=True); cv2.imwrite('/home/claude/detektiv/texturer/vagor_nor.webp',((nn*0.5+0.5)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
gr=cv2.imread('/home/claude/hamtat/ez/package/src/app/public/grass.jpg'); print('gras',gr.shape,gr.reshape(-1,3).mean(0)); cv2.imwrite('/home/claude/gr.jpg',gr)
di=cv2.imread('/home/claude/hamtat/ez/package/src/app/public/dirt_color.jpg'); print(di.shape); cv2.imwrite('/home/claude/di.jpg',di)
