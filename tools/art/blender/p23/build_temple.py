"""Original static cardstock Temple. Blender 5.3.1; metres; seedless.
Run Blender --background --python tools/art/blender/p23/build_temple.py.
Blender Z up/front -Y exports glTF Y up/front +Z; centre is the base origin.
"""
import bpy, json, math
from pathlib import Path
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[4]
OUT=ROOT/'src/p23/assets/landmark'
OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for x in bpy.data.materials: bpy.data.materials.remove(x)

def paper(name,hex):
    v=[int(hex[i:i+2],16)/255 for i in (1,3,5)]
    v=[c/12.92 if c<.04045 else ((c+.055)/1.055)**2.4 for c in v]
    m=bpy.data.materials.new(name); m.diffuse_color=(*v,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*v,1)
    p.inputs['Metallic'].default_value=0
    p.inputs['Roughness'].default_value=.96
    return m

ivory=paper('rice paper face #F2E8D5','#F2E8D5')
warm=paper('bamboo paper face #D8C29A','#D8C29A')
edge=paper('cut edge umber','#80644B')
lip=paper('cut edge lit','#F8EDD6')
blue=paper('mineral blue roof #365E8D','#365E8D')
blue_l=paper('blue roof folded lit','#5279A0')
blue_d=paper('blue roof folded shadow','#254B73')
blue_u=paper('blue roof paper underside','#1F3855')
red=paper('cinnabar red #B34D40','#B34D40')
red_l=paper('red folded edge','#D06A54')
red_d=paper('red door backing','#71382F')
teal=paper('painted beam teal #38694F','#38694F')
teal_l=paper('painted beam mint fold','#709685')
gold=paper('gingko gold #D5A44D','#D5A44D')
gold_l=paper('gold lit fold','#E7BC67')

def group(name,pivot):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o)
    o.empty_display_type='PLAIN_AXES'
    o['futurePivot']=json.dumps(pivot)
    o['localHingeAxis']='+X candidate, static A1 only'
    return o
base=group('base',[0,0,0]); hall=group('hall',[0,0,.84])
lo=group('roofLower',[0,0,3.17]); mid=group('roofMiddle',[0,0,4.85])
hi=group('roofUpper',[0,0,6.36]); finial=group('finial',[0,0,7.38])

def mesh(name,v,f,mat,parent,cut=None,side_start=0):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob)
    ob.parent=parent; me.materials.append(mat)
    if cut:
        me.materials.append(cut)
        for p in me.polygons[side_start:]: p.material_index=1
    return ob

def box(name,p,size,mat,parent):
    x,y,z=p; a,b,c=[s/2 for s in size]
    v=[(x+dx*a,y+dy*b,z+dz*c) for dz in (-1,1) for dy in (-1,1) for dx in (-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    return mesh(name,v,f,mat,parent)

def ring(name,ro,ri,z0,z1,mat,parent,n=48,side=None):
    v=[(r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n),z)
       for z in (z0,z1) for r in (ro,ri) for i in range(n)]
    f=[]
    for i in range(n):
        j=(i+1)%n
        f.extend(((2*n+i,2*n+j,3*n+j,3*n+i),(i,n+i,n+j,j),
                  (i,j,2*n+j,2*n+i),(n+i,3*n+i,3*n+j,n+j)))
    return mesh(name,v,f,mat,parent,side or edge,2*n)

def rod(name,a,b,w,d,mat,parent):
    a,b=Vector(a),Vector(b)
    o=box(name,(0,0,0),(w,d,(b-a).length),mat,parent)
    o.location=(a+b)/2
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return o

def pt(r,a,z): return (r*math.cos(a),r*math.sin(a),z)

# Three thick stepped die-cut rings. The light rim contrasts with brown cuts.
ring('podium bottom die-cut',5.8,.05,.05,.25,warm,base)
ring('podium middle die-cut',5.27,.05,.25,.48,ivory,base)
ring('podium upper die-cut',4.68,.05,.48,.78,ivory,base)
ring('podium lit paper lip',4.70,4.52,.76,.82,lip,base)
for a,title in [(-math.pi/2,'front'),(0,'east'),(math.pi/2,'rear'),(math.pi,'west')]:
    for i in range(5):
        o=box(f'{title} folded tread {i}',(0,0,0),(2.65,.29,.12),ivory,base)
        o.location=pt(4.65+i*.29,a,.75-i*.13)
        o.rotation_euler.z=a+math.pi/2
    for side in (-1,1):
        for i in range(3):
            r=4.75+i*.47; t=a+side*.24
            rod(f'{title} stair cheek {side} {i}',pt(r,t,.90-i*.21),
                pt(r+.48,t,.69-i*.21),.12,.16,warm,base)

for r,z,n in [(5.43,.36,56),(4.86,.66,48)]:
    def gap(a):
        return any(abs(math.atan2(math.sin(a-b),math.cos(a-b)))<.19
                   for b in (-math.pi/2,0,math.pi/2,math.pi))
    for i in range(n):
        a=i*2*math.pi/n; b=(i+1)*2*math.pi/n
        if gap(a): continue
        rod(f'balustrade post {r:.2f} {i}',pt(r,a,z+.32),pt(r,a,z+.66),.1,.1,ivory,base)
        if not gap(b):
            for height in (z+.50,z+.68):
                rod(f'balustrade slotted rail {r:.2f} {i} {height:.2f}',
                    pt(r,a,height),pt(r,b,height),.06,.06,ivory,base)

# Twenty-four folded hall bays: red door backing, raised paper lattice, posts.
N=24
for i in range(N):
    a=i*2*math.pi/N; b=(i+1)*2*math.pi/N
    v=[pt(r,t,z) for r,t,z in ((3.12,a,.85),(3.12,b,.85),(3.12,b,3.14),(3.12,a,3.14),
                                (3.06,a,.85),(3.06,b,.85),(3.06,b,3.14),(3.06,a,3.14))]
    mesh(f'hall folded wall {i:02d}',v,[(0,1,2,3),(4,7,6,5),(0,4,5,1),
         (1,5,6,2),(2,6,7,3),(3,7,4,0)],red_d,hall,edge,2)
    for t in (.22,.50,.78):
        rod(f'hall door muntin {i:02d} {t}',pt(3.18,a+(b-a)*t,1),
            pt(3.18,a+(b-a)*t,2.56),.055,.055,red_l,hall)
    for z in (1.28,1.65,2.02,2.39):
        rod(f'hall door lattice {i:02d} {z}',pt(3.19,a+.035,z),
            pt(3.19,b-.035,z),.052,.052,red_l,hall)
    rod(f'hall red column {i:02d}',pt(3.24,a,.82),pt(3.24,a,3.27),.17,.17,red,hall)
    rod(f'hall column lit fold {i:02d}',pt(3.27,a+.008,1.02),
        pt(3.27,a+.008,3.14),.035,.035,red_l,hall)

for r,z,n in [(3.41,2.65,24),(2.67,3.89,20),(1.78,5.14,16)]:
    ring(f'hall teal painted beam {r}',r,r-.38,z,z+.15,teal,hall,side=teal)
    ring(f'hall gold beam lip {r}',r+.01,r-.08,z+.15,z+.20,gold,hall,side=gold)
    for i in range(n):
        a=i*2*math.pi/n
        rod(f'beam gold printed fold {r} {i}',pt(r+.015,a,z-.05),
            pt(r+.015,a,z+.10),.045,.025,gold,hall)

def roof(name,parent,ri,ro,zi,zo,n):
    # Each independent radial sector has two mountain-fold planes, a dark
    # underside and 42 mm actual paper-board thickness.
    t=.042
    for i in range(n):
        a=i*2*math.pi/n; b=(i+1)*2*math.pi/n; m=(a+b)/2
        rise=.045 if i%2 else .10
        v=[pt(ri,a,zi),pt(ri,m,zi+rise),pt(ri,b,zi),
           pt(ro,a,zo),pt(ro,m,zo+rise*.45),pt(ro,b,zo)]
        v += [(x,y,z-t) for x,y,z in v]
        f=[(0,3,4,1),(1,4,5,2),(6,7,10,9),(7,8,11,10),
           (0,1,7,6),(1,2,8,7),(3,9,10,4),(4,10,11,5),
           (0,6,9,3),(2,5,11,8)]
        mesh(f'{name} folded sector {i:02d}',v,f,(blue,blue_l,blue_d)[i%3],parent,edge,4)
        rod(f'{name} radial valley crease {i:02d}',pt(ri,a,zi+.012),
            pt(ro,a,zo+.018),.018,.018,blue_d,parent)
    ring(f'{name} gold cut eave',ro+.06,ro-.06,zo-.025,zo+.035,gold,parent,n,side=gold)
    ring(f'{name} dark paper underside',ro-.02,ri,zo-.095,zo-.052,blue_u,parent,n)
    ring(f'{name} ivory folded collar',ri+.09,ri-.09,zi-.07,zi+.025,ivory,parent,n)

def drum(name,parent,r,z0,z1,n):
    ring(f'{name} folded teal card',r,r-.22,z0,z1,teal,parent,n,side=teal_l)
    ring(f'{name} ivory top cut',r+.03,r-.03,z1-.045,z1+.025,ivory,parent,n,side=ivory)
    ring(f'{name} gold lower print',r+.025,r-.03,z0+.045,z0+.095,gold,parent,n,side=gold)
    for i in range(n):
        a=i*2*math.pi/n
        rod(f'{name} cream painted panel {i:02d}',pt(r+.035,a,z0+.16),
            pt(r+.035,a,z1-.11),.075,.025,ivory,parent)
        if i%2==0:
            rod(f'{name} gold motif {i:02d}',pt(r+.055,a+.04,(z0+z1)/2-.13),
                pt(r+.055,a+.04,(z0+z1)/2+.13),.042,.02,gold_l,parent)

roof('lower eave',lo,1.96,4.40,4.12,3.20,36)
drum('middle clerestory',mid,2.72,4.00,4.93,24)
roof('middle eave',mid,1.43,3.47,5.72,4.85,32)
drum('upper clerestory',hi,1.82,5.59,6.43,20)
roof('upper eave',hi,.46,2.63,7.34,6.36,28)
ring('finial lower paper collar',.52,.19,7.28,7.44,gold,finial,24)
ring('finial stacked gilt sheet',.32,.06,7.44,7.60,gold_l,finial,24)
rod('finial upright paper spindle',(0,0,7.57),(0,0,7.88),.19,.19,gold,finial)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.21,location=(0,0,8.03))
bulb=bpy.context.object; bulb.name='finial faceted gilt bulb'; bulb.parent=finial
bulb.data.materials.append(gold_l)
ring('finial crown paper lip',.18,.03,8.19,8.24,gold_l,finial,24)

# Keep six transformable component roots but batch same-paper pieces inside
# each root. This preserves editable geometry while making live draws viable.
batches={}
for ob in list(bpy.data.objects):
    if ob.type=='MESH':
        key=(ob.parent.name,tuple(mat.name for mat in ob.data.materials))
        batches.setdefault(key,[]).append(ob)
for (parent_name,material_names),objects in batches.items():
    if len(objects)<2: continue
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects: ob.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    objects[0].name=f'{parent_name} | laminated {material_names[0]}'

bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'temple_paper_v1.blend'))
bpy.ops.export_scene.gltf(filepath=str(OUT/'temple_paper_v1.glb'),
    export_format='GLB',export_yup=True,export_normals=True,
    export_materials='EXPORT',export_extras=True,export_cameras=False,
    export_lights=False)
print(json.dumps({'groups':[g.name for g in (base,hall,lo,mid,hi,finial)],
    'objects':len(bpy.data.objects),'triangles':sum(len(p.vertices)-2 for o in bpy.data.objects
    if o.type=='MESH' for p in o.data.polygons),'card_thickness_m':.042},indent=2))
