import bpy,bmesh,math,random,sys
from mathutils import Vector,Matrix
S=int(sys.argv[1]) if len(sys.argv)>1 else 24; RX=int(sys.argv[2]) if len(sys.argv)>2 else 1400
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils;addon_utils.enable('cycles')
sc=bpy.context.scene;sc.render.engine='CYCLES';random.seed(4)
def mat(n,col,metal=0,rough=.5,bump=0,scale=40,emit=0,coat=0,detail=6,stretch=None,wear=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emit:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    if bump:
        co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');n1=t.nodes.new('ShaderNodeTexNoise');bp=t.nodes.new('ShaderNodeBump')
        n1.inputs['Scale'].default_value=scale;n1.inputs['Detail'].default_value=detail
        if stretch:mp.inputs['Scale'].default_value=stretch
        L.new(co.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],n1.inputs['Vector']);L.new(n1.outputs[0],bp.inputs['Height'])
        bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.004;L.new(bp.outputs[0],b.inputs['Normal'])
        n2=t.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=3.2;n2.inputs['Detail'].default_value=9;L.new(co.outputs['Object'],n2.inputs['Vector'])
        r=t.nodes.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.3;r.inputs['From Max'].default_value=.7;r.inputs['To Min'].default_value=max(.04,rough-.13);r.inputs['To Max'].default_value=min(1,rough+.16)
        L.new(n2.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Roughness'])
    if wear:
        g=t.nodes.new('ShaderNodeNewGeometry');cr=t.nodes.new('ShaderNodeMapRange');cr.inputs['From Min'].default_value=.52;cr.inputs['From Max'].default_value=.62
        L.new(g.outputs['Pointiness'],cr.inputs[0]);mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*col,1);mx.inputs[7].default_value=(.42,.43,.46,1);L.new(cr.outputs[0],mx.inputs[0]);L.new(mx.outputs[2],b.inputs['Base Color'])
    return m
CUIR=mat('cuir',(.012,.012,.014),0,.52,.55,230,detail=3)
METAL=mat('metal',(.03,.032,.037),.9,.40,.18,120,wear=1)
BROSSE=mat('brosse',(.10,.105,.115),1,.30,.25,60,stretch=(.6,40,40),wear=1)
CHROME=mat('chrome',(.62,.64,.68),1,.16)
NOIR=mat('noir',(.006,.006,.008),0,.35)
VERRE=mat('verre',(.0025,.003,.004),0,.34)
CAOU=mat('caoutchouc',(.014,.014,.015),0,.72,.3,300)
FIL=mat('fil',(.55,.56,.58),0,.7)
BL=mat('led blanche',(.9,.95,1),emit=9);FL=mat('led fluo',(.62,1,.03),emit=8);AM=mat('led ambre',(1,.42,.06),emit=6);ET=mat('led eteinte',(.05,.05,.055),0,.25)
root={}
def grp(n,m):
    e=bpy.data.objects.new(n,None);sc.collection.objects.link(e);e.matrix_world=m;root[n]=e;return e
def add(me,mt,p,loc=(0,0,0),rot=(0,0,0),bev=0,seg=3,smooth=True):
    o=bpy.data.objects.new('o',me);sc.collection.objects.link(o);o.data.materials.append(mt);o.location=loc;o.rotation_euler=rot
    if p:o.parent=p
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE'
    if smooth:
        for f in me.polygons:f.use_smooth=True
        if bev:w=o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def box(p,mt,x,y,z,w,d,h,bev=.006,rot=(0,0,0)):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts);me=bpy.data.meshes.new('b');bm.to_mesh(me);return add(me,mt,p,(x,y,z),rot,bev)
def cyl(p,mt,x,y,z,r,l,r2=None,n=40,bev=.002,rot=(math.pi/2,0,0)):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r2 or r,radius2=r,depth=l);me=bpy.data.meshes.new('c');bm.to_mesh(me);return add(me,mt,p,(x,y,z),rot,bev,2)
def vis(p,x,y,z,r=.009):
    cyl(p,BROSSE,x,y,z,r,.008,n=24);box(p,NOIR,x,y-.004,z,r*1.35,.003,r*.28,0,(0,random.random()*3,0))
def profil(p,pts,x0,x1,mt,n=2):
    """extrude un profil (y,z) le long de x"""
    bm=bmesh.new();rows=[[bm.verts.new((x0+(x1-x0)*i/(n-1),y,z)) for y,z in pts] for i in range(n)]
    for a,b in zip(rows,rows[1:]):
        for j in range(len(pts)-1):bm.faces.new((a[j],a[j+1],b[j+1],b[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('p');bm.to_mesh(me);return add(me,mt,p)
def arc(cy,cz,r,a0,a1,n=12):return [(cy+r*math.cos(math.radians(a0+(a1-a0)*i/n)),cz+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
# ---- capot en cuir : lèvre arrondie, pente vers le pare-brise
def chemin(c0=True):
    P=[];R=.42;a=math.radians(ANG);t=R*math.tan(a/2);X=CW/2
    P.append((Vector((X+WW*math.cos(a),-WW*math.sin(a),0)),a));P.append((Vector((X+t*math.cos(a),-t*math.sin(a),0)),a))
    C=Vector((X-t,-R,0))
    for i in range(11):
        b=a*(1-i/10);P.append((C+Vector((R*math.sin(b),R*math.cos(b),0)),b))
    P.append((Vector((0,0,0)),0));Q=[(Vector((-p.x,p.y,0)),-b) for p,b in P[:-1]][::-1]
    return P+Q
def balaye(pts,mt,sm=True):
    bm=bmesh.new();rows=[]
    for p,b in chemin():
        n=Vector((math.sin(b),math.cos(b),0));rows.append([bm.verts.new(p+n*y+Vector((0,0,z))) for y,z in pts])
    for a,b in zip(rows,rows[1:]):
        for j in range(len(pts)-1):bm.faces.new((a[j],a[j+1],b[j+1],b[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('s');bm.to_mesh(me);return add(me,mt,None)
def coutures(ys):
    P=chemin();acc=0;pas=.022
    for (p,b),(q,c) in zip(P,P[1:]):
        L=(q-p).length;d=(q-p)/L;u=pas-acc
        while u<L:
            pt=p+d*u;k=u/L;h=b+(c-b)*k;n=Vector((math.sin(h),math.cos(h),0))
            for y,z,a in ys:
                g=pt+n*y+Vector((0,0,z));o=box(None,FIL,g.x,g.y,g.z,.0125,.0034,.0034,.0012,(a,0,-h))
            u+=pas
        acc=(acc+L)%pas
ANG=24;CW=3.52;WW=1.6
HOOD=[(.10,.225),(-.10,.225)]+arc(-.12,.262,.037,270,120,14)+[(.05,.36),(.32,.47),(.50,.515)]+arc(.55,.455,.07,115,0,8)
def capot(p,x0,x1):
    profil(p,HOOD,x0,x1,CUIR,2)
    n=int((x1-x0)/.021)
    for i in range(n):
        x=x0+(i+.5)*(x1-x0)/n
        for (y,z,a) in((-.098,.3005,.55),(-.068,.316,.52)):
            c=box(p,FIL,x,y,z,.0125,.0032,.0032,.0012,(a,0,0))
def face(p,w,x=0):
    box(p,METAL,x,.06,-.02,w,.10,.50,.010)
    box(p,NOIR,x,.035,.205,w,.12,.05,.004)               # ombre sous la lèvre
def interrupteur(p,x,z,up,led):
    cyl(p,METAL,x,.004,z,.017,.012,n=6,bev=.001);cyl(p,BROSSE,x,-.004,z,.010,.014)
    cyl(p,CHROME,x,-.026,z+(.012 if up else -.012),.0045,.05,.0062,24,.002,(math.pi/2+(-.5 if up else .5),0,0))
    cyl(p,led,x,.005,z+.042,.0048,.008,n=20)
def molette(p,x,z,r,a):
    cyl(p,NOIR,x,.004,z,r*1.32,.006,n=64);cyl(p,METAL,x,-.018,z,r*.94,.045,r*1.02,28,.002);cyl(p,BROSSE,x,-.043,z,r*.80,.008,n=64,bev=.002)
    box(p,BL if r>.03 else CHROME,x+math.sin(a)*r*.55,-.048,z+math.cos(a)*r*.55,r*.09,.002,r*.42,0,(0,a,0))
    for k in range(11):
        t=math.radians(-135+27*k);box(p,FIL,x+math.sin(t)*r*1.52,.0085,z+math.cos(t)*r*1.52,.0018,.002,.009,0,(0,t,0))
def grille(p,x,z,w,h,n):
    box(p,NOIR,x,.0085,z,w,.006,h,.004)
    for i in range(n):box(p,METAL,x,-.002,z-h/2+(i+.5)*h/n,w-.012,.016,h/n*.46,.002,(.55,0,0))
def cadre(p,x,z,w,h,e=.02,mt=BROSSE):
    for a in(-1,1):box(p,mt,x,-.004,z+a*(h/2+e/2),w+2*e,.034,e,.005);box(p,mt,x+a*(w/2+e/2),-.004,z,e,.034,h,.005)
    box(p,VERRE,x,.006,z,w,.004,h,0)
    for a in(-1,1):
        for b in(-1,1):vis(p,x+a*(w/2+e/2),-.023,z+b*(h/2+e/2),.0062)
c=grp('centre',Matrix.Identity(4));face(c,CW)
GW,GH=2.92,.27;cadre(c,0,-.055,GW,GH)
for s in(-1,1):
    x=s*(CW/2-.15);molette(c,x-.0,.0,.040,s*.7)
    for k in range(3):interrupteur(c,x+(k-1)*.062,-.165,k!=1,(BL,FL,ET)[k])
    for k in range(5):cyl(c,(BL,BL,ET,AM if s>0 else BL,ET)[k],x+(k-2)*.026,.004,.092,.0052,.008,n=20)
    box(c,CHROME,s*(CW/2+.0),-.005,-.03,.012,.05,.47,.004)
for i in range(9):vis(c,-CW/2+.06+i*(CW-.12)/8,-.064,-.262,.0075)
with bpy.data.libraries.load('/mnt/user-data/uploads/StudioVisions/cockpit-blender/assets/blenderkit/module_interrupteurs/module_interrupteurs.blend') as (a,b):b.objects=[a.objects[0]]
KIT=b.objects[0]
with bpy.data.libraries.load('/mnt/user-data/uploads/StudioVisions/cockpit-blender/assets/blenderkit/boitier_molettes/boitier_molettes.blend') as (a,b):b.objects=[a.objects[0]]
KIT2=b.objects[0]
def kit(o,p,x,z,s,ry=0,y=.0):
    n=o.copy();sc.collection.objects.link(n);n.parent=p;n.matrix_parent_inverse=Matrix();n.location=(x,y,z);n.rotation_euler=(math.pi/2,ry,0);n.scale=(s,s,s);return n
for s in(-1,1):
    w=grp('aile%d'%s,Matrix.Translation((s*CW/2,0,0))@Matrix.Rotation(math.radians(-s*ANG) if True else 0,4,'Z')@Matrix.Translation((s*WW/2,0,0)))
    face(w,WW)
    kit(KIT,w,s*(-WW/2+.24),-.035,1.12);kit(KIT2,w,s*(.40),-.04,1.25)
    grille(w,s*(.02),.055,.30,.15,9)
    for k in range(6):interrupteur(w,s*.02+(k-2.5)*.05,-.13,k%3!=1,(BL,ET,FL,BL,ET,AM)[k])
    for i in range(5):vis(w,-WW/2+.06+i*(WW-.12)/4,-.064,-.262,.0075)
balaye(HOOD,CUIR);coutures([(-.105,.3085,.34),(-.055,.326,.34)])
balaye([(.05,-.236),(-.055,-.236)]+arc(-.058,-.252,.016,90,270,8)+[(.05,-.268)],BROSSE)
balaye([(.05,-.272),(-.02,-.272)]+arc(-.05,-.325,.053,60,200,10)+[(-.09,-.60)],CUIR)
FT=bpy.data.fonts.load('/home/claude/studio-visions-cockpit/fonts/InstrumentSans-Regular.ttf')
def mot(p,t,x,z,h=.017,mt=FIL):
    cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.font=FT;cu.size=h*1.35;cu.align_x='CENTER';cu.align_y='CENTER';cu.space_character=1.18;cu.extrude=.0006;cu.materials.append(mt)
    o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);o.parent=p;o.location=(x,.0085,z);o.rotation_euler=(math.pi/2,0,0)
mot(c,'NWF-01   VEILLEUR',0,.128,.016)
for s,t in((-1,'CAP'),(1,'PORTÉE')):mot(c,t,s*(CW/2-.15),-.085,.014)
G1,G2=root['aile-1'],root['aile1']
mot(G1,'AIR',-.02,.158,.014);mot(G2,'AIR',.02,.158,.014);mot(G1,'CIRCUITS',-.02,-.185,.014);mot(G2,'CIRCUITS',.02,-.185,.014);mot(G1,'C-01',.55,.158,.014);mot(G2,'R-02',-.55,.158,.014)
# ---- lumières : contre-jour froid (la baie), chaleur ambrée à gauche, filet blanc
def aire(loc,to,sx,sy,e,col):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
aire((0,3.4,1.25),(0,0,.3),6,.25,90,(.66,.82,1))
aire((0,-1.2,2.6),(0,0,.1),6.5,.25,60,(.86,.93,1))
aire((-3.6,-1.6,1.4),(-1.4,0,-.05),1,1,95,(1,.66,.36))
aire((3.8,-1.4,1.5),(1.4,0,-.05),1,1,80,(.62,.80,1))
aire((0,-4.2,2.6),(0,0,-.05),5,.5,110,(1,1,1))
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.02,.025,.035,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.5
cam=bpy.data.cameras.new('c');cam.sensor_width=36;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);D=7.2;co.location=(0,-D,.045);co.rotation_euler=(math.pi/2,0,0)
VW=5.5;cam.lens=36*D/VW;sc.camera=co
r=sc.render;r.resolution_x=RX;r.resolution_y=int(RX*.17);r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA'
cy=sc.cycles;cy.samples=S;cy.use_denoising=True;cy.max_bounces=5;cy.use_adaptive_sampling=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35
r.filepath='/home/claude/w/dash/dash.png'
import time;t=time.time();bpy.ops.render.render(write_still=True)
from bpy_extras.object_utils import world_to_camera_view as w2
bpy.context.view_layer.update()
print('T',time.time()-t,'verre',[tuple(round(v,4) for v in w2(sc,co,Vector(q))[:2]) for q in((-GW/2,.004,-.055+GH/2),(GW/2,.004,-.055-GH/2))])
