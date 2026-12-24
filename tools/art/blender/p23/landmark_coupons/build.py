"""P23 R2-B paper-first landmark coupons; Blender 5.3.1; metres; no network.
Run: Blender --background --python tools/art/blender/p23/landmark_coupons/build.py
R1 geometry and the R2-A atlas are read-only references. No full Temple is made.
"""
import bpy, hashlib, json, math
from pathlib import Path

ROOT=Path(__file__).resolve().parents[5]
OUT=ROOT/'src/p23/assets/landmark-coupons'
OUT.mkdir(parents=True,exist_ok=True)
ATLAS=ROOT/'src/p23/assets/paper-lab/paper_material_v2_512.png'
assert ATLAS.is_file()
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
image=bpy.data.images.load(str(ATLAS),check_existing=True)
image.name='Frozen Paper Material V2 atlas'
image.pack()
PALETTE=[('#F2E8D5','ivory face'),('#365E8D','mineral blue'),
         ('#B34D40','cinnabar red'),('#38694F','pine teal'),
         ('#D5A44D','ginkgo gold'),('#E6D8BD','warm paper core')]
materials=[]
def linear(v):
 v=v/255
 return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
for idx,(hexcode,name) in enumerate(PALETTE):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Metallic'].default_value=0;p.inputs['Roughness'].default_value=.98
 t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=image;t.interpolation='Linear'
 m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color'])
 m.diffuse_color=tuple(linear(int(hexcode[k:k+2],16)) for k in (1,3,5))+(1,)
 m['atlasBand']=idx;materials.append(m)

def group(name,at,parent=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o)
 o.parent=parent;o.location=at
 return o
roof=group('roofCoupon',(-3.3,1.75,0))
door=group('doorCoupon',(3.15,1.75,0))
stairs=group('stairCoupon',(0,-3.05,0))
tab_group=group('doorTab',(0,0,0),door)

def make_mesh(name,verts,faces,face_materials,parent,properties=None):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
 for m in materials:me.materials.append(m)
 for polygon,idx in zip(me.polygons,face_materials):polygon.material_index=idx
 uv=me.uv_layers.new(name='paperUV')
 for polygon in me.polygons:
  for li in polygon.loop_indices:
   x,y,z=me.vertices[me.loops[li].vertex_index].co
   band=polygon.material_index
   u=(x*.17+.5)%1
   v=((y if abs(polygon.normal.z)>.55 else z)*.15+.5)%1
   uv.data[li].uv=(u,(band+.13+v*.74)/6)
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.parent=parent
 for key,value in (properties or {}).items():o[key]=json.dumps(value) if isinstance(value,(list,dict)) else value
 return o

def closed_sheet(name,top,top_faces,face_materials,thickness_vector,parent,properties=None,back_material=0):
 """Close a folded thin surface with one side wall per exposed outline edge."""
 n=len(top);delta=thickness_vector
 verts=list(top)+[(x+delta[0],y+delta[1],z+delta[2]) for x,y,z in top]
 faces=list(top_faces)+[tuple(n+k for k in reversed(face)) for face in top_faces]
 indices=list(face_materials)+[back_material]*len(top_faces)
 edges={}
 for face in top_faces:
  for a,b in zip(face,face[1:]+face[:1]):
   key=tuple(sorted((a,b)))
   edges.setdefault(key,[]).append((a,b))
 for directed in edges.values():
  if len(directed)==1:
   a,b=directed[0]
   faces.append((a,n+a,n+b,b));indices.append(5)
  else:assert len(directed)==2
 return make_mesh(name,verts,faces,indices,parent,properties)

def polar(r,a,z):return (r*math.cos(a),r*math.sin(a),z)
PROFILE=[(.48,2.48),(1.28,2.08),(2.20,1.72),(3.03,1.57),(3.22,1.60)]
RANGES=[(-116,-90),(-90,-64),(-64,-38)]
for sector,(a0,a1) in enumerate(RANGES):
 # A 0.16-degree die-cut seam leaves no coincident side walls or z fighting.
 a,b=math.radians(a0+.08),math.radians(a1-.08)
 angles=[a,(a+b)/2,b]
 top=[polar(r,angle,z+(.037*(1-(r/3.22)**2) if j==1 else 0))
      for r,z in PROFILE for j,angle in enumerate(angles)]
 faces=[]
 for i in range(4):
  for j in range(2):
   k=3*i+j;faces.append((k,k+3,k+4,k+1))
 props={'sourceOutline2D':[[PROFILE[0][0],a0],[PROFILE[-1][0],a0],[PROFILE[-1][0],a1],[PROFILE[0][0],a1]],
        'folds2D':[{'radius':r,'kind':'radial slope crease'} for r,_ in PROFILE[1:-1]]+
                  [{'angleDegrees':(a0+a1)/2,'kind':'mountain rib'}],
        'sheetThicknessMetres':.036,'sectorIndex':sector}
 closed_sheet(f'roof folded sector {sector+1}',top,faces,[1]*len(faces),(0,0,-.036),roof,props)
 # Two restrained independent die-cut paper tiles per sector; the small
 # vertical offset shows a real overlap rather than a glossy printed stripe.
 for j,(r0,r1) in enumerate(((1.27,1.70),(2.17,2.61))):
  aa=a+.025;bb=b-.025
  def height(r):
   for k in range(len(PROFILE)-1):
    x0,z0=PROFILE[k];x1,z1=PROFILE[k+1]
    if x0<=r<=x1:return z0+(z1-z0)*(r-x0)/(x1-x0)
   return PROFILE[-1][1]
  tile=[polar(r,ang,height(r)+.052) for r,ang in ((r0,aa),(r1,aa),(r1,bb),(r0,bb))]
  closed_sheet(f'roof layered tile {sector+1}-{j+1}',tile,[(0,1,2,3)],[1],(0,0,-.018),roof,
               {'sourceOutline2D':[[r0,a0],[r1,a0],[r1,a1],[r0,a1]],'sheetThicknessMetres':.018})
 # A flat gold paper foil at the eave. It is a cut strip, not a round tube.
 trim=[polar(r,ang,1.617) for r,ang in ((3.13,a),(3.22,a),(3.22,b),(3.13,b))]
 closed_sheet(f'gold paper eave {sector+1}',trim,[(0,1,2,3)],[4],(0,0,-.014),roof,
              {'sourceOutline2D':[[3.13,a0],[3.22,a0],[3.22,a1],[3.13,a1]]})

def grid_sheet(name,nx,ny,cell,occupied,front,thick,face,parent,vertical=False,offset=(0,0),back=0):
 """Die-cut surface made from a 2D cell mask; missing cells are real holes."""
 v=[];cache={};f=[];indices=[]
 def index(i,j,side):
  key=(i,j,side)
  if key not in cache:
   x=(i-nx/2)*cell+offset[0]
   q=(j-ny/2)*cell+offset[1]
   point=(x,front+(thick if side else 0),q) if vertical else (x,q,front-(thick if side else 0))
   cache[key]=len(v);v.append(point)
  return cache[key]
 for i,j in sorted(occupied):
  a,b,c,d=index(i,j,0),index(i+1,j,0),index(i+1,j+1,0),index(i,j+1,0)
  aa,bb,cc,dd=index(i,j,1),index(i+1,j,1),index(i+1,j+1,1),index(i,j+1,1)
  f.extend(((a,b,c,d),(dd,cc,bb,aa)));indices.extend((face,back))
  for di,dj,quad in ((0,-1,(a,aa,bb,b)),(1,0,(b,bb,cc,c)),
                     (0,1,(c,cc,dd,d)),(-1,0,(d,dd,aa,a))):
   if (i+di,j+dj) not in occupied:f.append(quad);indices.append(5)
 return make_mesh(name,v,f,indices,parent,{'cellMetres':cell,'sourceOccupiedCells':len(occupied),'sheetThicknessMetres':thick})

# One red pierced sheet: 3 x 4 smooth rectangular apertures, one-cell webs.
NX,NY=17,21
holes={(i,j) for sx in (2,7,12) for sy in (2,7,12,17)
       for i in range(sx,sx+3) for j in range(sy,sy+3)}
occ={(i,j) for i in range(NX) for j in range(NY) if (i,j) not in holes}
grid_sheet('one continuous pierced cinnabar window',NX,NY,.14,occ,-.05,.036,2,door,
           vertical=True,offset=(0,1.72),back=0)

# Upright columns are folded strips with two real longitudinal creases.
for side in (-1,1):
 x=side*1.34
 profile=[(x-.17,.06),(x-.08,-.145),(x+.06,-.145),(x+.17,.06)]
 top=[(xx,yy,z) for z in (.18,3.18) for xx,yy in profile]
 faces=[(i,i+1,i+5,i+4) for i in range(3)]
 closed_sheet(f'folded cinnabar column {side}',top,faces,[2]*3,(0,.028,0),door,
              {'sourceOutline2D':profile,'folds2D':[profile[1],profile[2]],
               'foldAnglesDegrees':[64,0,-64],'sheetThicknessMetres':.028},back_material=0)

# Teal paper fascia has an actual 0.42 x 0.28 m slot for the folded tab.
FX,FY=19,7
slot={(i,j) for i in range(8,11) for j in range(2,4)}
fascia={(i,j) for i in range(FX) for j in range(FY) if (i,j) not in slot}
fascia_obj=grid_sheet('slotted teal fascia',FX,FY,.14,fascia,3.26,.034,3,door,
                      offset=(0,-.19),back=0)
fascia_obj['slotSizeMetres']=[.42,.28]

# A true folded, non-coplanar tab: two joined top faces share the crease,
# with a 51.8-degree turn toward the viewer above the inserted tongue.
tab_top=[(-.115,-.19,3.00),(.115,-.19,3.00),(-.115,-.19,3.59),(.115,-.19,3.59),
         (-.45,-.52,3.85),(.45,-.52,3.85)]
closed_sheet('folded inserted blue tab',tab_top,[(0,1,3,2),(2,3,5,4)],[1,1],
             (0,.035,0),tab_group,
             {'sourceOutline2D':[[-.115,3.00],[.115,3.00],[.115,3.59],[.45,3.85],
                                 [-.45,3.85],[-.115,3.59]],
              'folds2D':[[[-.115,3.59],[.115,3.59]]],
              'foldAngleDegrees':51.8,'sheetThicknessMetres':.035,
              'assembly':'0.23 m tongue through 0.42 x 0.28 m open fascia slot'},back_material=0)

# Three R1-profile arcuate levels are re-expressed as four stacked thin cards
# each. The R1 70-degree footprint, radii and step arrangement stay recognizable.
def arc_card(name,outer,z,thick):
 angles=[math.radians(-125+i*70/12) for i in range(13)]
 inner=.03
 top=[polar(r,a,z) for r in (inner,outer) for a in angles]
 faces=[(i,i+13,i+14,i+1) for i in range(12)]
 return closed_sheet(name,top,faces,[0]*12,(0,0,-thick),stairs,
                     {'sourceOutline2D':[[inner,-125],[outer,-125],[outer,-55],[inner,-55]],
                      'sheetThicknessMetres':thick,'R1ProfileOuterRadiusMetres':outer})
for level,(outer,z,pitch,thick) in enumerate(((2.90,.18,.050,.035),
                                              (2.54,.39,.058,.035),
                                              (2.16,.61,.0615,.035))):
 for sheet in range(4):arc_card(f'podium tier {level+1} laminated card {sheet+1}',outer,z-sheet*pitch,thick)

# Four front treads preserve R1 step count, now as thin individual paper cards.
for i in range(4):
 y=-2.30-i*.24;z=.54-i*.13
 x0,x1=-.79,.79;y0,y1=y-.13,y+.13
 top=[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)]
 closed_sheet(f'front stair paper tread {i+1}',top,[(0,1,2,3)],[0],(0,0,-.039),stairs,
              {'sourceOutline2D':[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],'sheetThicknessMetres':.039})

# A pair of one-piece die-cut rail cards keeps R1's open rhythm without rods.
def rail_card(side):
 nx,ny=9,4
 missing={(i,j) for i in (1,2,4,5,7) for j in (1,2)}
 occupied={(i,j) for i in range(nx) for j in range(ny) if (i,j) not in missing}
 vertices=[];lookup={};faces=[];face_mats=[]
 def index(i,j,back):
  key=(i,j,back)
  if key not in lookup:
   t=i/nx;y=-2.58+1.14*t;z=.30+.53*t+j*.075
   lookup[key]=len(vertices);vertices.append((side*(.87+.028*back),y,z))
  return lookup[key]
 for i,j in sorted(occupied):
  a,b,c,d=index(i,j,0),index(i+1,j,0),index(i+1,j+1,0),index(i,j+1,0)
  aa,bb,cc,dd=index(i,j,1),index(i+1,j,1),index(i+1,j+1,1),index(i,j+1,1)
  faces.extend(((a,b,c,d),(dd,cc,bb,aa)));face_mats.extend((0,0))
  for di,dj,quad in ((0,-1,(a,aa,bb,b)),(1,0,(b,bb,cc,c)),
                     (0,1,(c,cc,dd,d)),(-1,0,(d,dd,aa,a))):
   if (i+di,j+dj) not in occupied:faces.append(quad);face_mats.append(5)
 return make_mesh(f'folded railing side {side}',vertices,faces,face_mats,stairs,
                  {'sourceOutline2D':[[-2.58,.30],[-1.44,.83],[-1.44,1.13],[-2.58,.60]],
                   'cutoutCells2D':sorted([list(p) for p in missing]),'sheetThicknessMetres':.028})
for side in (-1,1):rail_card(side)

bpy.context.scene.unit_settings.system='METRIC'
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'landmark_coupons_v2.blend'))

# Keep each roof sector and the door tab independently addressable. Export-only
# joins reduce calls for small repeated paper tiles, eaves and podium laminae.
def join_named(parent,prefix,new_name):
 objs=[o for o in bpy.data.objects if o.type=='MESH' and o.parent==parent and o.name.startswith(prefix)]
 if len(objs)<2:return
 ids=[o.name for o in objs]
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 bpy.ops.object.join();objs[0].name=new_name;objs[0]['sourceComponentIds']=json.dumps(ids)
join_named(roof,'roof layered tile','roof tile export batch')
join_named(roof,'gold paper eave','gold eave export batch')
join_named(stairs,'podium tier','podium paper export batch')
join_named(stairs,'front stair paper tread','stair tread export batch')
join_named(stairs,'folded railing side','rail card export batch')
# All six source materials have identical PBR settings and use the same atlas;
# only the UV band changes the visible colour. Export one material without
# changing source face roles, UVs, sheet nodes or future fold boundaries.
for ob in bpy.data.objects:
 if ob.type=='MESH':
  for polygon in ob.data.polygons:polygon.material_index=0
bpy.ops.export_scene.gltf(filepath=str(OUT/'landmark_coupons_v2.glb'),export_format='GLB',
                          export_apply=False,export_extras=True)
files={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in
       (OUT/'landmark_coupons_v2.blend',OUT/'landmark_coupons_v2.glb')}
manifest={'version':'P23 R2-B landmark coupons','units':'metres',
          'license':'Original CraftTravel procedural work',
          'sourceAtlas':'src/p23/assets/paper-lab/paper_material_v2_512.png',
          'sourceAtlasSha256':hashlib.sha256(ATLAS.read_bytes()).hexdigest(),
          'roots':['roofCoupon','doorCoupon','stairCoupon'],
          'profileRadialMetres':PROFILE,'roofSectorsDegrees':RANGES,
          'paperThicknessMetres':[.014,.018,.028,.034,.035,.036,.039],
          'doorApertures':12,'doorSlotMetres':[.42,.28],
          'doorTongueMetres':[.23,.035],'doorTabFoldDegrees':51.8,
          'stairTiers':3,'cardsPerTier':4,'frontTreads':4,
          'rebuild':'Blender --background --python tools/art/blender/p23/landmark_coupons/build.py',
          'files':files}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'files':files,'atlas':manifest['sourceAtlasSha256']}))
