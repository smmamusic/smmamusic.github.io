import sys; from scene import *
W=int(sys.argv[1]); SPP=int(sys.argv[2]); out=sys.argv[3]; seed=int(sys.argv[4])
s=reset(); M=materials(); rng=random.Random(seed); put=Put(); H=11.0; X=2.6
sp=[sprig(M,random.Random(40+i),rng.uniform(.9,1.15),rng.choice([4,5])) for i in range(6)]
def axis(z): return Vector((.10*math.sin(z*1.1+seed),0,z))
top=1.0; end=-9.2; n=190
for k in range(n):
    t=(k+rng.random())/n; z=top+(end-top)*t; a=k*2.39996+rng.gauss(0,.3); w=1 if t<.8 else 1-.45*(t-.8)/.2
    rad=Vector((math.cos(a),math.sin(a),0)); d=Vector((0,0,-rng.uniform(.75,1.4)))+rad*rng.uniform(.3,.72)*w
    put(rng.choice(sp),axis(z)+rad*.05,rot_to(d,rng.uniform(0,2*PI)),rng.uniform(.65,.98)*(w*.3+.7))
B={k:bauble_mesh(M,k) for k in ('gold','goldm','goldg','red','redm')}
keys=['red','goldg','gold','redm','goldm','red','goldg'] if seed%2 else ['goldg','redm','goldm','red','gold','goldg','redm']
for i,k in enumerate(keys):
    z=-.5-i*1.28+rng.uniform(-.12,.12); sx=(1 if i%2 else -1)*rng.uniform(.12,.42); r=rng.uniform(.28,.42)
    put(B[k],axis(z)+Vector((sx,-.66,0)),Euler((rng.uniform(-.3,.1),rng.uniform(-.3,.3),rng.uniform(0,6))).to_quaternion(),r)
c=cone_mesh(M,random.Random(seed))
for z,sx in ((-1.35,-.42),(-4.1,.45),(-6.7,-.42)): put(c,axis(z)+Vector((sx*(1 if seed%2 else -1),-.6,0)),rot_to((rng.uniform(-.5,.5),-.6,-.5),rng.uniform(0,6),Vector((0,0,1))),.37)
be=sph(M,'berry',28)
for z in (-.1,-2.2,-3.4,-5.2,-7.6):
    sx=rng.uniform(-.45,.45)
    for k in range(6): put(be,axis(z)+Vector((sx+rng.gauss(0,.12),-.74+rng.gauss(0,.06),rng.gauss(0,.12))),None,rng.uniform(.06,.082))
led=sph(M,'led',14); V=[];F=[];pts=[];N=700
for i in range(N+1):
    t=i/N; a=2*PI*8*t+seed; r=.6*(1 if t<.8 else 1-.5*(t-.8)/.2); z=top+(end+.3-top)*t; pts.append(axis(z)+Vector((math.sin(a)*r,-math.cos(a)*r,.1*math.sin(t*60))))
tube(V,F,pts,.0085,.0085,5); put(mesh('wire',V,F,[M['wire']]),(0,0,0))
for k in range(44): i=int((k+.5)/44*N); put(led,pts[i]+Vector((0,-.015,0)),rot_to((rng.uniform(-1,1),-.5,rng.uniform(-.2,1))),(.042,.027,.027))
room(); camera(0,-H/2,X,W,int(W*H/X)); s.cycles.samples=SPP; s.render.filepath=out; bpy.ops.render.render(write_still=True)
led_mask(out)
