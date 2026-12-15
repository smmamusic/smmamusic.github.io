import sys; from scene import *
W=int(sys.argv[1]); SPP=int(sys.argv[2]); out=sys.argv[3]; seed=int(sys.argv[4])
s=reset(); M=materials(); rng=random.Random(seed); put=Put(); X=5.0; Z=3.3
sp=[sprig(M,random.Random(70+i),rng.uniform(1.1,1.35),5) for i in range(6)]
for k in range(90):
    x=rng.gauss(0,.62); x=max(-1.15,min(1.15,x)); d=Vector((x*1.1+rng.gauss(0,.35),rng.uniform(-.5,.4),rng.uniform(.05,.95)*(1.1-abs(x)*.5)))
    put(rng.choice(sp),(x*.75,rng.uniform(.1,.9),rng.uniform(.05,.45)),rot_to(d,rng.uniform(0,6)),rng.uniform(.7,1.05))
B={k:bauble_mesh(M,k) for k in ('gold','goldm','goldg','red','redm')}
A=[('red',-.62,.50),('gold',.42,.44),('goldg',1.22,.33),('redm',-1.35,.30)] if seed%2 else [('gold',-.5,.48),('redm',.55,.46),('red',1.32,.31),('goldg',-1.3,.34)]
for k,x,r in A: put(B[k],(x,-.75-(.5-r),r),Euler((rng.uniform(-.9,-.2),rng.uniform(-1,1),rng.uniform(0,6))).to_quaternion(),r)
put(B['goldm'],(-.05,-.2,1.0),Euler((-.5,.3,1)).to_quaternion(),.3)
c=cone_mesh(M,random.Random(seed)); put(c,(-.05,-1.25,.36),rot_to((.8,-.5,.15),1,Vector((0,0,1))),.40)
be=sph(M,'berry',28)
for x,z in ((-1.0,.95),(.95,.95),(.2,1.45)):
    for k in range(7): put(be,(x+rng.gauss(0,.13),-.45+rng.gauss(0,.07),z+rng.gauss(0,.11)),None,rng.uniform(.065,.088))
led=sph(M,'led',14)
for k in range(20): put(led,(lambda x:(x,rng.uniform(-.75,-.35),rng.uniform(.1,1.35-.55*abs(x))))(rng.uniform(-1.4,1.4)),rot_to((rng.uniform(-1,1),-.5,rng.uniform(-.2,1))),(.042,.027,.027))
room(); camera(0,Z/2-.62,X,W,int(W*Z/X)); s.cycles.samples=SPP; s.render.filepath=out; bpy.ops.render.render(write_still=True)
led_mask(out)
