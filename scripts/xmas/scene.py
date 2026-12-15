import bpy, math, random, sys
from mathutils import Vector, Matrix, Quaternion, Euler
PI=math.pi
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'
    s.render.film_transparent=True; s.cycles.use_denoising=True
    s.cycles.max_bounces=8; s.cycles.transparent_max_bounces=8; s.cycles.sample_clamp_indirect=6
    s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=0.02
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'; 
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    return s
def mat(name,build):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree
    b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); build(nt,b,nt.nodes,nt.links); return m
def noise(N,scale,detail=4,coord='Object',nt=None):
    tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail
    nt.links.new(tc.outputs[coord],n.inputs['Vector']); return n
def ramp(N,stops):
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(0.5)
    for k,(p,c) in zip(e,stops): k.position=p; k.color=(*c,1)
    return r
def materials():
    M={}
    def needle(nt,b,N,L):
        # colour differs sprig by sprig and needle by needle, pale wax on the underside
        oi=N.new('ShaderNodeObjectInfo'); geo=N.new('ShaderNodeNewGeometry')
        mx=N.new('ShaderNodeMath'); mx.operation='ADD'; m2=N.new('ShaderNodeMath'); m2.operation='MULTIPLY'; m2.inputs[1].default_value=.5
        L.new(oi.outputs['Random'],mx.inputs[0]); L.new(geo.outputs['Random Per Island'],mx.inputs[1]); L.new(mx.outputs[0],m2.inputs[0])
        r=ramp(N,[(0,(.016,.045,.016)),(.4,(.03,.085,.026)),(.75,(.06,.13,.04)),(.93,(.10,.165,.055)),(1,(.14,.1,.035))]); L.new(m2.outputs[0],r.inputs[0])
        L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.42; b.inputs['Specular IOR Level'].default_value=.45
    M['needle']=mat('needle',needle)
    def twig(nt,b,N,L):
        b.inputs['Base Color'].default_value=(.07,.04,.02,1); b.inputs['Roughness'].default_value=.85
    M['twig']=mat('twig',twig)
    def bauble(col,rough,metal=1,bump=.0,glit=False,coat=0):
        def f(nt,b,N,L):
            b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
            n=noise(N,2.2,6,nt=nt); r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.35; r.inputs['From Max'].default_value=.75
            r.inputs['To Min'].default_value=rough*.8; r.inputs['To Max'].default_value=rough*1.5+.03; L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Roughness'])
            bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.04; bp.inputs['Distance'].default_value=.03; n2=noise(N,3.5,2,nt=nt); L.new(n2.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
            if glit:
                tc=N.new('ShaderNodeTexCoord'); v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=75; L.new(tc.outputs['Object'],v.inputs['Vector'])
                mp=N.new('ShaderNodeMix'); mp.data_type='VECTOR'; mp.inputs['Factor'].default_value=.42
                sub=N.new('ShaderNodeVectorMath'); sub.operation='SUBTRACT'; sub.inputs[1].default_value=(.5,.5,.5); L.new(v.outputs['Color'],sub.inputs[0])
                sc=N.new('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs['Scale'].default_value=1.1; L.new(sub.outputs[0],sc.inputs[0])
                g=N.new('ShaderNodeNewGeometry'); ad=N.new('ShaderNodeVectorMath'); ad.operation='ADD'; L.new(g.outputs['Normal'],ad.inputs[0]); L.new(sc.outputs[0],ad.inputs[1])
                no=N.new('ShaderNodeVectorMath'); no.operation='NORMALIZE'; L.new(ad.outputs[0],no.inputs[0]); L.new(no.outputs[0],b.inputs['Normal'])
        return f
    M['gold']=mat('gold',bauble((.83,.53,.17),.06)); M['goldm']=mat('goldm',bauble((.72,.45,.16),.3))
    M['goldg']=mat('goldg',bauble((.80,.50,.17),.25,glit=True))
    M['red']=mat('red',bauble((.36,.006,.012),.07,coat=1)); M['redm']=mat('redm',bauble((.30,.008,.014),.33))
    def cap(nt,b,N,L): b.inputs['Base Color'].default_value=(.72,.5,.22,1); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.28
    M['cap']=mat('cap',cap)
    def cone(nt,b,N,L):
        geo=N.new('ShaderNodeNewGeometry'); n=noise(N,14,5,nt=nt); a=N.new('ShaderNodeAttribute'); a.attribute_name='tip'
        ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.35; L.new(n.outputs[0],ad.inputs[0]); L.new(a.outputs['Fac'],ad.inputs[2])
        r=ramp(N,[(.1,(.025,.012,.006)),(.6,(.10,.05,.023)),(.95,(.21,.12,.06)),(1.0,(.36,.25,.15))]); L.new(ad.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
        b.inputs['Roughness'].default_value=.62
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.02; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    M['cone']=mat('cone',cone)
    def berry(nt,b,N,L):
        b.inputs['Base Color'].default_value=(.42,.008,.006,1); b.inputs['Roughness'].default_value=.16; b.inputs['Subsurface Weight'].default_value=.15; b.inputs['Subsurface Radius'].default_value=(.05,.01,.01)
    M['berry']=mat('berry',berry)
    def led(nt,b,N,L):
        b.inputs['Emission Color'].default_value=(1,.5,.14,1); b.inputs['Emission Strength'].default_value=16
    M['led']=mat('led',led)
    def wire(nt,b,N,L): b.inputs['Base Color'].default_value=(.02,.035,.015,1); b.inputs['Roughness'].default_value=.5
    M['wire']=mat('wire',wire)
    return M
def mesh(name,V,F,mats,fm=None,smooth=True,tip=None):
    m=bpy.data.meshes.new(name); m.from_pydata(V,[],F)
    for x in mats: m.materials.append(x)
    if fm: m.polygons.foreach_set('material_index',fm)
    m.polygons.foreach_set('use_smooth',[smooth]*len(F))
    if tip: a=m.attributes.new('tip','FLOAT','POINT'); a.data.foreach_set('value',tip)
    m.update(); return m
def basis(d):
    d=d.normalized(); u=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))).normalized(); return d,u,d.cross(u)
def tube(V,F,pts,r0,r1,n=5):
    s=len(V)
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]); d,u,w=basis(d); r=r0+(r1-r0)*i/(len(pts)-1)
        for k in range(n): a=2*PI*k/n; V.append(p+u*math.cos(a)*r+w*math.sin(a)*r)
    for i in range(len(pts)-1):
        for k in range(n): a=s+i*n+k; b=s+i*n+(k+1)%n; F.append((a,b,b+n,a+n))
def sprig(M,rng,length=1.15,side=5):
    """a fir shoot: a curved stem with side shoots, flat needles set spirally and combed upwards and forwards"""
    V=[];F=[];fm=[]
    def shoot(p0,d0,ln,r):
        pts=[];p=p0.copy();d=d0.normalized();n=14; droop=rng.uniform(-.02,.03)
        for i in range(n+1):
            pts.append(p.copy()); d=(d+Vector((rng.gauss(0,.025),rng.gauss(0,.025),rng.gauss(0,.02)-droop))).normalized(); p=p+d*ln/n
        f0=len(F); tube(V,F,pts,r,r*.45); fm.extend([1]*(len(F)-f0))
        cnt=int(ln*105); ga=2.39996
        for k in range(cnt):
            t=(k+.5)/cnt*n; i=min(int(t),n-1); q=pts[i].lerp(pts[i+1],t-i); ax,u,w=basis(pts[i+1]-pts[i])
            a=k*ga+rng.gauss(0,.2); rad=u*math.cos(a)+w*math.sin(a)
            fwd=rng.uniform(.42,.8)+.6*max(0,(t/n-.85)/.15)
            dr=(rad+ax*fwd+Vector((0,0,.12))).normalized(); L=rng.uniform(.15,.215)*(1-.25*(t/n)**4)
            if rng.random()<.03: L*=.5
            wd=dr.cross(ax).normalized()*.0105; th=dr.cross(wd).normalized()*.004; bend=ax*L*rng.uniform(.0,.14)
            s=len(V); m=q+dr*L*.55+bend*.35; e=q+dr*L+bend; b0=q+dr*.008
            V.extend([b0-wd*.5,b0+th,b0+wd*.5,b0-th, m-wd,m+th,m+wd,m-th, e-wd*.45,e+th*.5,e+wd*.45,e-th*.5])
            for o in (0,4):
                for j in range(4): F.append((s+o+j,s+o+(j+1)%4,s+o+4+(j+1)%4,s+o+4+j))
            F.append((s+8,s+9,s+10,s+11)); fm.extend([0]*9)
        return pts
    main=shoot(Vector((0,0,0)),Vector((1,0,.05)),length,.018)
    for j in range(side):
        i=2+int(j*9/max(1,side)); sgn=1 if j%2 else -1; d=Vector((.8,sgn*rng.uniform(.6,.95),rng.uniform(-.05,.3)))
        shoot(main[i],d,length*(.62-.07*j)*rng.uniform(.85,1.1),.011)
    return mesh('sprig',V,F,[M['needle'],M['twig']],fm)
def bauble_mesh(M,key):
    """sphere, crimped metal cap, wire loop"""
    V=[];F=[];fm=[];nu,nv=96,48
    for j in range(nv+1):
        t=PI*j/nv
        for i in range(nu): a=2*PI*i/nu; V.append(Vector((math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t))))
    for j in range(nv):
        for i in range(nu): a=j*nu+i;b=j*nu+(i+1)%nu; F.append((a,a+nu,b+nu,b)); fm.append(0)
    s=len(V); prof=[(.235,.955),(.24,.975),(.205,1.0),(.2,1.13),(.185,1.155),(0.001,1.165)]
    for r,z in prof:
        for i in range(nu): a=2*PI*i/nu; rr=r*(1+(.035*math.cos(a*24) if 0<z-.94<.07 or z<1.14 and r<.21 else 0)); V.append(Vector((rr*math.cos(a),rr*math.sin(a),z)))
    for j in range(len(prof)-1):
        for i in range(nu): a=s+j*nu+i;b=s+j*nu+(i+1)%nu; F.append((a,b,b+nu,a+nu)); fm.append(1)
    f0=len(F); pts=[Vector((.085*math.sin(a),0,1.23-.1*math.cos(a))) for a in [2*PI*k/20 for k in range(21)]]; tube(V,F,pts,.016,.016,8); fm.extend([1]*(len(F)-f0))
    return mesh('b_'+key,V,F,[M[key],M['cap']],fm)
def cone_mesh(M,rng):
    """pine cone: woody scales on a spiral, each with a thickened tip"""
    V=[];F=[];tip=[]; N=105
    for k in range(N):
        t=k/N; a=k*2.39996; z=-.95+1.85*t; prof=math.sin(PI*min(1,(t*.86+.13)))**.7
        op=(1.05-.75*t)*(.4 if t<.08 else 1); ln=.62*prof*(1-.25*t)+.08; w=.25*prof+.05
        rad=Vector((math.cos(a),math.sin(a),0)); up=Vector((0,0,1)); d=(rad*math.sin(.35+op)+up*math.cos(.35+op)).normalized(); side=rad.cross(up); nrm=side.cross(d).normalized()
        base=rad*.07+up*z; s=len(V); rows=6; cols=7; j0=rng.uniform(.9,1.1)
        for lay in (0,1):
            for i in range(rows):
                u=i/(rows-1); ww=w*(.35+.65*math.sin(PI*.5*min(1,u*1.35)))*(1 if u<.85 else .8)
                for c in range(cols):
                    v=c/(cols-1)*2-1; round_=-(v*v)*.10*(u**2)
                    th=(.018+.05*u**3)*(1-abs(v)**3)*(1 if lay else -1)
                    p=base+d*(ln*j0*u+round_)+side*v*ww*.5+nrm*(th+.10*u*u*-1*ln+.05*v*v)
                    V.append(p); tip.append(.08+.85*u**2.2)
        n=rows*cols
        for lay in (0,1):
            for i in range(rows-1):
                for c in range(cols-1):
                    q=s+lay*n+i*cols+c; f=(q,q+1,q+cols+1,q+cols); F.append(f if lay else f[::-1])
        e=s+(rows-1)*cols
        for c in range(cols-1): F.append((e+c,e+c+1,e+n+c+1,e+n+c))
        for i in range(rows-1):
            for c in (0,cols-1): q=s+i*cols+c; F.append((q,q+cols,q+cols+n,q+n))
    return mesh('cone',V,F,[M['cone']],None,True,tip)
def sph(M,key,n=20):
    V=[];F=[]
    for j in range(n//2+1):
        t=PI*j/(n//2)
        for i in range(n): a=2*PI*i/n; V.append(Vector((math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t))))
    for j in range(n//2):
        for i in range(n): a=j*n+i;b=j*n+(i+1)%n; F.append((a,a+n,b+n,b))
    return mesh('s_'+key,V,F,[M[key]])
class Put:
    def __init__(s,period=None): s.p=period; s.c=bpy.context.scene.collection
    def __call__(s,me,loc,rot=None,sc=1):
        rot=rot if rot is not None else Quaternion()
        if isinstance(sc,(int,float)): sc=(sc,)*3
        for k in ((-1,0,1) if s.p else (0,)):
            o=bpy.data.objects.new(me.name,me); o.location=Vector(loc)+Vector((k*(s.p or 0),0,0)); o.rotation_mode='QUATERNION'; o.rotation_quaternion=rot; o.scale=sc; s.c.objects.link(o)
def room(M=None,power=1,led=True):
    """a sitting room behind the camera: what the glass and metal reflect. Never seen directly."""
    def emis(name,col,st):
        m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=st; o=n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m
    def diff(name,col): 
        m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=.8; return m
    def quad(c,u,v,m):
        c,u,v=map(Vector,(c,u,v)); me=mesh('q',[c-u-v,c+u-v,c+u+v,c-u+v],[(0,1,2,3)],[m],None,False); o=bpy.data.objects.new('room',me); o.visible_camera=False; bpy.context.scene.collection.objects.link(o); return o
    w=diff('wall',(.42,.36,.29)); fl=diff('floor',(.12,.065,.035)); ce=diff('ceil',(.6,.57,.52)); dk=diff('dark',(.05,.045,.045))
    S=40
    quad((0,-S,0),(S,0,0),(0,0,25),w); quad((-S,0,0),(0,S,0),(0,0,25),w); quad((S,0,0),(0,S,0),(0,0,25),dk); quad((0,0,-25),(S,0,0),(0,S,0),fl); quad((0,0,25),(S,0,0),(0,S,0),ce)
    day=emis('day',(.82,.91,1),11*power)
    for i in (0,1):
        for j in (0,1,2): quad((-27+i*9.6,-S+1,-7+j*9.0),(4.4,0,0),(0,0,4.1),day)
    quad((24,-S+3,5),(3.2,0,0),(0,0,3.6),emis('lamp',(1,.62,.3),16*power))
    quad((4,-14,24),(13,0,0),(0,9,0),emis('top',(1,.93,.84),5.5*power))
    # furniture shapes, so reflections are not empty
    quad((6,-S+4,-15),(9,0,0),(0,0,6),dk); quad((34,-S+6,-6),(3,0,0),(0,0,17),diff('door',(.2,.1,.05)))
    rng=random.Random(5); wm=emis('tree',(1,.6,.25),26)
    for k in range(26): x=rng.uniform(9,17); z=rng.uniform(-18,8); h=(z+18)/26; x=13+(x-13)*(1-h); quad((x,-S+6,z),(.22,0,0),(0,0,.22),wm)
def camera(cx,cz,w,px,pz):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=w if px>=pz else w*pz/px; o=bpy.data.objects.new('c',c); o.location=(cx,-20,cz); o.rotation_euler=(PI/2,0,0); s.collection.objects.link(o); s.camera=o; s.render.resolution_x=px; s.render.resolution_y=pz; s.render.resolution_percentage=100
def rot_to(d,roll=0,axis=Vector((1,0,0))): return axis.rotation_difference(Vector(d).normalized()) @ Quaternion(axis,roll)
def led_mask(out):
    """second picture: the bulbs alone, hidden where something is in front of them, so only real bulbs get a glow"""
    s=bpy.context.scene; h=bpy.data.materials.new('hold'); h.use_nodes=True; N=h.node_tree.nodes; N.clear(); a=N.new('ShaderNodeHoldout'); o=N.new('ShaderNodeOutputMaterial'); h.node_tree.links.new(a.outputs[0],o.inputs[0])
    for me in bpy.data.meshes:
        if me.name.startswith('s_led'): continue
        for i in range(len(me.materials)): me.materials[i]=h
    s.cycles.samples=12; s.cycles.use_denoising=False; s.render.filepath=out.replace('.png','_led.png'); bpy.ops.render.render(write_still=True)
