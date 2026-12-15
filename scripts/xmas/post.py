import cv2, numpy as np, os
from PIL import Image
O='out/'; D='xmas/'; os.makedirs(D,exist_ok=True)
for a,b,wrap in (('garland','garland',1),('dropL','side-left',0),('dropR','side-right',0),('cornerL','corner-left',0),('cornerR','corner-right',0)):
    im=np.asarray(Image.open(O+a+'.png').convert('RGBA')).astype(np.float32)/255; h,w=im.shape[:2]
    P=80; im=np.pad(im,((P,P),(P,P),(0,0)),mode='constant')
    if wrap: im[:,:P]=im[:,w:w+P]; im[:,-P:]=im[:,P:2*P]
    al=im[...,3:]; pre=im[...,:3]*al
    L=np.asarray(Image.open(O+a+'_led.png').convert('RGBA')).astype(np.float32)/255; src=np.pad(L[...,3],P)
    if wrap: src[:,:P]=src[:,w:w+P]; src[:,-P:]=src[:,P:2*P]
    q=w/(1600 if wrap else 320*(1 if 'drop' in a else 1.6))
    g=sum(cv2.GaussianBlur(src,(0,0),s)*k for s,k in ((2.5*q,1.6),(7*q,5),(17*q,9))); g=.7*(1-np.exp(-g*1.3))[...,None]
    glow=g*np.array([1,.62,.26],np.float32)
    out=pre+glow*(1-pre); A=np.clip(np.maximum(1-(1-al)*(1-g*.8),out.max(2,keepdims=True)),0,1)
    rgb=np.where(A>1e-4,out/np.maximum(A,1e-4),0)
    r=np.random.default_rng(1).normal(0,.008,rgb.shape[:2]+(1,)); rgb=np.clip(rgb+r,0,1)
    o=np.dstack([rgb,A])[P:-P,P:-P]
    Image.fromarray((o*255+.5).astype(np.uint8)).save(D+b+'.webp',quality=84,alpha_quality=90,method=6)
    print(b,w,h,round(float(src.sum())),os.path.getsize(D+b+'.webp')//1024,'KB')
