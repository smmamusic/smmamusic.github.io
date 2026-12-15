import sys; from scene import *
W=int(sys.argv[1]); SPP=int(sys.argv[2]); out=sys.argv[3]
s=reset(); M=materials(); rng=random.Random(21); L=10.0; put=Put(L)
sp=[sprig(M,random.Random(i),rng.uniform(1.0,1.3),rng.choice([4,5,6])) for i in range(7)]
def axis(x): return Vector((x,.06*math.sin(2*PI*x/L*3),.10*math.sin(2*PI*x/L)+.05*math.sin(2*PI*x/L*2+1)))
n=250
for k in range(n):
    x=(k+rng.random())/n*L; a=k*2.39996+rng.gauss(0,.3); sg=1 if k%3 else -1
    rad=Vector((0,math.cos(a),math.sin(a))); d=Vector((sg*rng.uniform(.55,1.25),0,0))+rad*rng.uniform(.45,.95)+Vector((0,0,-.12))
    put(rng.choice(sp),axis(x)+rad*.06,rot_to(d,rng.uniform(0,2*PI)),rng.uniform(.7,1.08))
B={k:bauble_mesh(M,k) for k in ('gold','goldm','goldg','red','redm')}
def hang(x,z,key,r,y=-.62):
    put(B[key],axis(x)+Vector((0,y,z)),Euler((rng.uniform(-.35,.15),rng.uniform(-.4,.4),rng.uniform(0,6))).to_quaternion(),r)
hang(1.0,-.28,'red',.40); hang(1.78,-.42,'goldm',.30); hang(1.5,.22,'goldg',.22,-.7)
hang(3.65,-.36,'gold',.42); hang(4.4,-.12,'redm',.27,-.7)
hang(6.2,-.32,'redm',.38); hang(6.95,-.40,'gold',.29); hang(6.75,.16,'goldg',.21,-.72)
hang(8.75,-.34,'goldg',.40); hang(9.5,-.2,'red',.29)
c1,c2=cone_mesh(M,random.Random(3)),cone_mesh(M,random.Random(8))
for x,z,q in ((2.75,-.12,.43),(5.3,-.2,.46),(7.85,-.05,.42)):
    put(rng.choice([c1,c2]),axis(x)+Vector((0,-.62,z)),rot_to((rng.uniform(-.7,.7),-.75,rng.uniform(-.5,-.1)),rng.uniform(0,6),Vector((0,0,1))),q)
be=sph(M,'berry',28)
for x,z in ((.25,.15),(3.05,.32),(4.95,.28),(5.75,-.3),(8.2,.34),(7.45,-.36),(2.35,.1)):
    for k in range(rng.randint(5,8)):
        put(be,axis(x)+Vector((rng.gauss(0,.13),-.72+rng.gauss(0,.07),z+rng.gauss(0,.11))),Euler((rng.random()*6,rng.random()*6,0)).to_quaternion(),rng.uniform(.062,.085))
# string of warm micro lights wound round the garland
led=sph(M,'led',14); V=[];F=[]; pts=[]; turns=7; N=700
for i in range(N+1):
    t=i/N; a=2*PI*turns*t; r=.66+.07*math.sin(2*PI*t*11); x=L*t; pts.append(axis(x)+Vector((.12*math.sin(2*PI*t*17),-math.cos(a)*r,math.sin(a)*r*.92)))
tube(V,F,pts,.0085,.0085,5); put(mesh('wire',V,F,[M['wire']]),(0,0,0))
for k in range(46):
    i=int((k+.5)/46*N); put(led,pts[i]+Vector((0,-.015,.01)),rot_to((rng.uniform(-1,1),-.5,rng.uniform(-.2,1))),(.042,.027,.027))
room(); H=int(W*.28); camera(L/2,0.02,L,W,H); s.cycles.samples=SPP; s.render.filepath=out; bpy.ops.render.render(write_still=True)
led_mask(out)
