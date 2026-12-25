"""Independent static Paper-First Temple V2.1 art closeout. Blender 5.3.1, metres.
Run with -- --phase whitebox or -- --phase final. No old asset is modified.
Blender Z-up/front -Y maps to glTF Y-up/front +Z.
"""
import bpy, hashlib, json, math, sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[5]
OUT=ROOT/'src/p23/assets/temple-v2-1';OUT.mkdir(parents=True,exist_ok=True)
PHASE='whitebox' if '--phase' in sys.argv and sys.argv[sys.argv.index('--phase')+1]=='whitebox' else 'final'
FINAL=PHASE=='final'
ATLAS=ROOT/'src/p23/assets/architecture-r1/paper_material_v2_1_512.png'
assert ATLAS.is_file()
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):bpy.data.materials.remove(m)
palette=[('#F2E8D5','ivory'),('#365E8D','mineral blue'),('#B34D40','cinnabar'),
         ('#38694F','pine'),('#D5A44D','ginkgo gold'),('#C4BAA9','warm grey core')]
def linear(v):
 v=v/255
 return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
image=bpy.data.images.load(str(ATLAS));image.pack()
materials=[]
for band,(color,name) in enumerate(palette):
 m=bpy.data.materials.new('whitebox cardstock' if not FINAL else name)
 m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Metallic'].default_value=0;p.inputs['Roughness'].default_value=.98
 if FINAL:
  t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=image
  m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color'])
 else:p.inputs['Base Color'].default_value=(.77,.76,.72,1)
 m.diffuse_color=tuple(linear(int(color[k:k+2],16)) for k in (1,3,5))+(1,)
 materials.append(m)

pivots={'base':[0,0,0],'hall':[0,0,.80],'roofLower':[0,0,3.20],
        'roofMiddle':[0,0,4.85],'roofUpper':[0,0,6.36],
        'finial':[0,0,7.32]}
roots={}
for name,pivot in pivots.items():
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o)
 o['futurePivotMetres']=json.dumps(pivot);o['staticA2']=True
 roots[name]=o

def mesh(name,vertices,faces,roles,parent,meta=None):
 assert len(faces)==len(roles)
 me=bpy.data.meshes.new(name);me.from_pydata(vertices,[],faces);me.update()
 for material in materials:me.materials.append(material)
 for polygon,role in zip(me.polygons,roles):polygon.material_index=role if FINAL else 0
 uv=me.uv_layers.new(name='paperUV')
 for polygon in me.polygons:
  for li in polygon.loop_indices:
   x,y,z=me.vertices[me.loops[li].vertex_index].co
   u=max(.03,min(.97,.50+x*.075+y*.012))
   v=max(.12,min(.88,.46+z*.045+y*.018))
   uv.data[li].uv=(u,(polygon.material_index+v)/6 if FINAL else v)
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.parent=parent
 for key,value in (meta or {}).items():o[key]=json.dumps(value) if isinstance(value,(list,dict)) else value
 return o

def thin_sheet(name,top,top_faces,roles,delta,parent,meta=None,back=0):
 n=len(top);vertices=list(top)+[tuple(v[k]+delta[k] for k in range(3)) for v in top]
 faces=list(top_faces)+[tuple(n+k for k in reversed(face)) for face in top_faces]
 mats=list(roles)+[back]*len(top_faces);edges={}
 for face in top_faces:
  for a,b in zip(face,face[1:]+face[:1]):edges.setdefault(tuple(sorted((a,b))),[]).append((a,b))
 for pairs in edges.values():
  assert len(pairs)<=2
  if len(pairs)==1:
   a,b=pairs[0];faces.append((a,n+a,n+b,b));mats.append(5)
 return mesh(name,vertices,faces,mats,parent,meta)

def pt(r,a,z):return (r*math.cos(a),r*math.sin(a),z)
def annulus(name,ro,ri,z,thick,role,parent,n=96):
 top=[pt(r,2*math.pi*i/n,z) for r in (ro,ri) for i in range(n)]
 faces=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
 return thin_sheet(name,top,faces,[role]*n,(0,0,-thick),parent,
                   {'paperThicknessMetres':thick,'outerRadiusMetres':ro,'innerRadiusMetres':ri})
def band(name,r,z0,z1,thick,role,parent,n=96):
 verts=[pt(rad,2*math.pi*i/n,z) for rad,z in ((r,z0),(r,z1),(r-thick,z0),(r-thick,z1)) for i in range(n)]
 faces=[];roles=[]
 for i in range(n):
  j=(i+1)%n
  faces.extend(((i,j,n+j,n+i),(2*n+i,3*n+i,3*n+j,2*n+j),
                (n+i,n+j,3*n+j,3*n+i),(i,2*n+i,2*n+j,j)))
  roles.extend((role,0,5,5))
 return mesh(name,verts,faces,roles,parent,{'paperThicknessMetres':thick})
def quad_card(name,points,role,delta,parent,meta=None):
 return thin_sheet(name,points,[(0,1,2,3)],[role],delta,parent,meta)

# A2.1 silhouette: three continuous laminated rings, four stair approaches,
# a single circular hall and exactly three descending roof profiles.
for tier,(radius,top) in enumerate(((5.8,.23),(5.25,.49),(4.65,.78)),1):
 for layer in range(4 if FINAL else 1):
  annulus(f'podium tier {tier} card {layer+1}',radius,.07,top-layer*.053,.036,
          0,roots['base'])
 if FINAL:
  # Exposed laminated core strips separate the ivory tiers at game scale.
  for layer in (1,3):
   height=top-layer*.053
   band(f'podium tier {tier} exposed core {layer}',radius+.012,
        height-.028,height-.010,.014,5,roots['base'],n=72)

for direction,label in ((-math.pi/2,'front'),(0,'east'),(math.pi/2,'rear'),(math.pi,'west')):
 tangent=(-math.sin(direction),math.cos(direction))
 for step in range(5):
  radius=4.60+step*.29;z=.74-step*.135;half=1.28
  points=[]
  for r,u in ((radius, -half),(radius+.285,-half),(radius+.285,half),(radius,half)):
   points.append((r*math.cos(direction)+u*tangent[0],r*math.sin(direction)+u*tangent[1],z))
  quad_card(f'{label} stair tread {step+1}',points,0,(0,0,-.038),roots['base'])
 if FINAL:
  for side in (-1,1):
   u=side*1.34
   outline=[(4.48,.76),(4.75,.76),(4.75,.62),(5.04,.62),(5.04,.49),
            (5.33,.49),(5.33,.35),(5.62,.35),(5.62,.22),(5.92,.22),
            (5.92,.055),(4.48,.055)]
   points=[(r*math.cos(direction)+u*tangent[0],r*math.sin(direction)+u*tangent[1],z)
           for r,z in outline]
   thin_sheet(f'{label} die-cut stair cheek {side}',points,[tuple(range(len(points)))],[0],
              (tangent[0]*.025,tangent[1]*.025,0),roots['base'])

def cut_panel(name,a,r,z0,width,height,cols,rows,holes,role,parent,thick=.032):
 """One connected punched cardstock panel on a circle tangent plane."""
 tangent=(-math.sin(a),math.cos(a));normal=(math.cos(a),math.sin(a))
 vertices=[];cache={};faces=[];roles=[]
 def index(c,h,back):
  key=(c,h,back)
  if key not in cache:
   u=(c/cols-.5)*width;radius=r-(thick if back else 0)
   cache[key]=len(vertices)
   vertices.append((radius*normal[0]+u*tangent[0],radius*normal[1]+u*tangent[1],
                    z0+h/rows*height))
  return cache[key]
 occupied={(c,h) for c in range(cols) for h in range(rows) if (c,h) not in holes}
 for c,h in sorted(occupied):
  a0,b,c0,d=index(c,h,0),index(c+1,h,0),index(c+1,h+1,0),index(c,h+1,0)
  aa,bb,cc,dd=index(c,h,1),index(c+1,h,1),index(c+1,h+1,1),index(c,h+1,1)
  faces.extend(((a0,b,c0,d),(dd,cc,bb,aa)));roles.extend((role,role))
  for dc,dh,quad in ((0,-1,(a0,aa,bb,b)),(1,0,(b,bb,cc,c0)),
                     (0,1,(c0,cc,dd,d)),(-1,0,(d,dd,aa,a0))):
   if (c+dc,h+dh) not in occupied:faces.append(quad);roles.append(5)
 return mesh(name,vertices,faces,roles,parent,
             {'holeCells2D':sorted([list(p) for p in holes]),'paperThicknessMetres':thick,
              'panelAngleRadians':a,'radiusMetres':r,'widthMetres':width,
              'heightMetres':height,'rows':rows,'cols':cols,'bottomMetres':z0})

# Open die-cut rail cards are interrupted at all four stair approaches.
# Their upright webs are one connected sheet per bay, without box/rod bars.
rail_counts=[]
for tier,r,z0,n in ((1,5.43,.27,44),(2,4.86,.53,36)):
 count=0
 for i in range(n):
  a=(i+.5)*2*math.pi/n
  if any(abs(math.atan2(math.sin(a-b),math.cos(a-b)))<.235
         for b in (-math.pi/2,0,math.pi/2,math.pi)):continue
  openings={(c,h) for c in (1,2,4,5) for h in (1,2,3)}
  cut_panel(f'base tier {tier} die-cut rail {i:02d}',a,r,z0,
            2*math.pi*r/n*.96,.60,7,5,openings,0,roots['base'],thick=.045)
  count+=1
 rail_counts.append(count)

def horizontal_slot(name,a,r,z,parent):
 """A connected punched horizontal cardstock connector, open through Z."""
 tangent=(-math.sin(a),math.cos(a));normal=(math.cos(a),math.sin(a))
 cols,rows=9,5;width,depth=.44,.28;thick=.025
 missing={(c,h) for c in range(2,7) for h in range(1,4)}
 vertices=[];cache={};faces=[];roles=[]
 def index(c,h,back):
  key=(c,h,back)
  if key not in cache:
   u=(c/cols-.5)*width;rr=r+(h/rows-.5)*depth
   cache[key]=len(vertices)
   vertices.append((rr*normal[0]+u*tangent[0],rr*normal[1]+u*tangent[1],
                    z-(thick if back else 0)))
  return cache[key]
 for c in range(cols):
  for h in range(rows):
   if (c,h) in missing:continue
   p=[index(i,j,0) for i,j in ((c,h),(c+1,h),(c+1,h+1),(c,h+1))]
   q=[index(i,j,1) for i,j in ((c,h),(c+1,h),(c+1,h+1),(c,h+1))]
   faces.extend((tuple(p),tuple(reversed(q))));roles.extend((3,0))
   for dc,dh,edge in ((0,-1,(0,1)),(1,0,(1,2)),(0,1,(2,3)),(-1,0,(3,0))):
    if (c+dc,h+dh) in missing or not (0<=c+dc<cols and 0<=h+dh<rows):
     x,y=edge;faces.append((p[x],q[x],q[y],p[y]));roles.append(5)
 return mesh(name,vertices,faces,roles,parent,
             {'slotWidthMetres':width*5/cols,'slotDepthMetres':depth*3/rows,
              'paperThicknessMetres':thick,'angleRadians':a,'radiusMetres':r})

window_centres=[];bay_count=24;bay_width=2*math.pi*3.15/bay_count*.91
bay_types={'mainEntrance':0,'secondaryWindow':0,'wallWindow':0}
for i in range(bay_count):
 # Four cardinal main doors line up with the four five-step stair approaches.
 angle=-math.pi/2+i*2*math.pi/bay_count
 rows=17;cols=11
 if i%6==0:
  bay_type='mainEntrance'
  apertures=[(3,0,5,11),(2,14,3,2),(6,14,3,2)]
 elif i%6 in (1,5):
  bay_type='secondaryWindow'
  apertures=[(3,5,5,8)]
 else:
  bay_type='wallWindow'
  apertures=[(2,7,3,4),(6,7,3,4)]
 bay_types[bay_type]+=1
 holes={(c,h) for cx,ry,w,hh in apertures for c in range(cx,cx+w) for h in range(ry,ry+hh)}
 cut_panel(f'hall pierced bay {i:02d}',angle,3.15,.89,bay_width,2.16,cols,rows,holes,
           2,roots['hall'])['bayType']=bay_type
 for cx,ry,w,hh in apertures:
  window_centres.append({'bay':i,'bayType':bay_type,'angle':angle,
                         'u':((cx+w/2)/cols-.5)*bay_width,
                         'z':.89+(ry+hh/2)/rows*2.16})
 if FINAL:
  if bay_type=='mainEntrance':
   radial=(math.cos(angle),math.sin(angle));tangent=(-radial[1],radial[0])
   def doorpos(u,r,z):return (r*radial[0]+u*tangent[0],r*radial[1]+u*tangent[1],z)
   for side in (-1,1):
    hinge=side*.174;free=side*.056
    leaf=[doorpos(hinge,3.19,.90),doorpos(free,3.30,.90),
          doorpos(free,3.30,2.18),doorpos(hinge,3.19,2.18)]
    quad_card(f'hall main {i:02d} folded red door leaf {side}',leaf,2,
              (-radial[0]*.025,-radial[1]*.025,0),roots['hall'],
              {'bayType':bay_type,'doorLeaf':'folded cardstock'})
   lintel=[doorpos(-.32,3.34,2.25),doorpos(.32,3.34,2.25),
           doorpos(.32,3.34,2.39),doorpos(-.32,3.34,2.39)]
   quad_card(f'hall main {i:02d} pine lintel',lintel,3,
             (-radial[0]*.027,-radial[1]*.027,0),roots['hall'])
   gold=[doorpos(-.32,3.36,2.39),doorpos(.32,3.36,2.39),
         doorpos(.32,3.36,2.43),doorpos(-.32,3.36,2.43)]
   quad_card(f'hall main {i:02d} gold paper cut',gold,4,
             (-radial[0]*.016,-radial[1]*.016,0),roots['hall'])
  # Longitudinal three-face folded column at each bay boundary.
  boundary=-math.pi/2+(i-.5)*2*math.pi/bay_count
  radial=(math.cos(boundary),math.sin(boundary));tan=(-radial[1],radial[0])
  primary=i%6 in (0,1)
  profile=[(-.13 if primary else -.10,3.18),(-.06 if primary else -.045,3.34 if primary else 3.30),
           (.06 if primary else .045,3.34 if primary else 3.30),(.13 if primary else .10,3.18)]
  top=[(rad*radial[0]+u*tan[0],rad*radial[1]+u*tan[1],z)
       for z in (.82,3.22) for u,rad in profile]
  thin_sheet(f'hall folded red column {i:02d}',top,
             [(k,k+1,k+5,k+4) for k in range(3)],[2]*3,
             (-radial[0]*.028,-radial[1]*.028,0),roots['hall'],
             {'foldCount':2,'paperThicknessMetres':.028,'primaryEntrancePost':primary})
band('hall red top hem',3.32,2.95,3.24,.03,2,roots['hall'])
if FINAL:
 band('hall pine beam',3.36,3.17,3.34,.028,3,roots['hall'])
 band('hall gold printed lip',3.38,3.32,3.37,.014,4,roots['hall'])
 for i in range(24):
  a=-math.pi/2+i*2*math.pi/24
  u=.13;rr=3.39;z=3.275
  points=[pt(rr,a-d,z),pt(rr,a,z+.055),pt(rr,a+d,z),pt(rr,a,z-.055)] if (d:=.024) else []
  thin_sheet(f'hall gold lozenge {i:02d}',points,[(0,1,2,3)],[4],
             (-math.cos(a)*.012,-math.sin(a)*.012,0),roots['hall'])

roof_data=[('roofLower',1.96,4.40,4.12,3.20,36),
           ('roofMiddle',1.43,3.47,5.72,4.85,36),
           ('roofUpper',.46,2.63,7.34,6.36,36)]
for name,ri,ro,zi,zo,sectors in roof_data:
 root=roots[name]
 radii=[ri,ri+(ro-ri)*.28,ri+(ro-ri)*.56,ri+(ro-ri)*.82,ro]
 heights=[zi,zi-(zi-zo)*.43,zi-(zi-zo)*.77,zo-.025,zo]
 for s in range(sectors):
  a0=s*2*math.pi/sectors+math.radians(.006)
  a1=(s+1)*2*math.pi/sectors-math.radians(.006);am=(a0+a1)/2
  top=[pt(r,a,z+((.11*(1-r/ro)+.02) if j==1 else 0))
       for r,z in zip(radii,heights) for j,a in enumerate((a0,am,a1))]
  faces=[(3*k+j,3*k+j+3,3*k+j+4,3*k+j+1) for k in range(4) for j in range(2)]
  thin_sheet(f'{name} folded sector {s:02d}',top,faces,[1]*len(faces),(0,0,-.036),root,
             {'mountainAngleRadians':am,'paperThicknessMetres':.036,
              'creaseRadiiMetres':radii[1:-1]})
  if FINAL:
   for tile,(r0,r1) in enumerate(zip(radii[1:-1],radii[2:])):
    # Thin overlapped die-cut roof cards clear the raised central rib.
    def height(r):
     for k in range(4):
      if radii[k]<=r<=radii[k+1]:
       t=(r-radii[k])/(radii[k+1]-radii[k]);return heights[k]*(1-t)+heights[k+1]*t
     return zo
    lo_r=r0-.06;hi_r=r1+.045
    aa=a0+.008;bb=a1-.008
    q=[pt(r,a,height(r)+.028+.015*tile+
          ((.11*(1-r/ro)+.02) if j==1 else 0))
       for r in (lo_r,hi_r) for j,a in enumerate((aa,am,bb))]
    thin_sheet(f'{name} layered folded roof tile {s:02d}-{tile}',q,
               [(0,3,4,1),(1,4,5,2)],[1,1],(0,0,-.010),root,
               {'radialLayerOverlapMetres':.105,
                'heightOffsetMetres':.028+.015*tile,'paperThicknessMetres':.010})
 if FINAL:
  annulus(f'{name} thin gold eave',ro+.055,ro-.035,zo+.018,.014,4,root,n=sectors*2)
  annulus(f'{name} ivory folded collar',ri+.12,ri-.12,zi-.02,.025,0,root,n=72)

 # Faceted clerestory walls connect the three eaves in both whitebox/final.
for name,r,z0,z1 in (('roofMiddle',2.67,3.90,4.88),('roofUpper',1.80,5.58,6.41)):
 band(f'{name} pine clerestory',r,z0,z1,.03,3,roots[name],n=72)
 if FINAL:
  for i in range(24):
   a=(i+.5)*2*math.pi/24
   q=[pt(r+.023,a-.019,z0+.16),pt(r+.023,a+.019,z0+.16),
      pt(r+.023,a+.019,z1-.14),pt(r+.023,a-.019,z1-.14)]
   quad_card(f'{name} ivory printed fold {i:02d}',q,0,
             (-math.cos(a)*.012,-math.sin(a)*.012,0),roots[name])
  annulus(f'{name} gold lower hem',r+.035,r-.035,z0+.08,.016,4,roots[name],n=72)

if FINAL:
 # Four actual slotted paper tabs at cardinal hall/roof connections.
 for i,a in enumerate((-math.pi/2,0,math.pi/2,math.pi)):
  horizontal_slot(f'hall slotted connector {i}',a,3.43,3.25,roots['hall'])
  rr=(math.cos(a),math.sin(a));tt=(-rr[1],rr[0])
  def pos(u,r,z):return (r*rr[0]+u*tt[0],r*rr[1]+u*tt[1],z)
  q=[pos(-.095,3.43,3.10),pos(.095,3.43,3.10),
     pos(-.095,3.43,3.37),pos(.095,3.43,3.37),
     pos(-.19,3.23,3.52),pos(.19,3.23,3.52)]
  thin_sheet(f'hall folded connector tab {i}',q,[(0,1,3,2),(2,3,5,4)],[4,4],
             (-rr[0]*.025,-rr[1]*.025,0),roots['hall'],
             {'foldAngleDegrees':53.1,'tongueWidthMetres':.19,
              'slotWidthMetres':.44*5/9,'slotDepthMetres':.28*3/5})

# A paper finial: nested thin gold rings and crossed slotted upright cards.
for i,(ro,z) in enumerate(((.48,7.29),(.35,7.43),(.24,7.57))):
 annulus(f'finial gold crown card {i+1}',ro,.035,z,.035,4,roots['finial'],n=32)
if FINAL:
 for axis in (0,1):
  top=[(-.10,0,7.57),(.10,0,7.57),(.10,0,7.93),(-.10,0,7.93)] if axis==0 else [
       (0,-.10,7.57),(0,.10,7.57),(0,.10,7.93),(0,-.10,7.93)]
  thin_sheet(f'finial slotted cross {axis}',top,[(0,1,2,3)],[4],
             (0,.022,0) if axis==0 else (.022,0,0),roots['finial'],
             {'slotDepthMetres':.18,'paperThicknessMetres':.022})
 for i in range(8):
  a=i*math.pi/4
  q=[pt(.20,a-.17,7.90),pt(.20,a+.17,7.90),
     pt(.055,a+.17,8.16),pt(.055,a-.17,8.16)]
  quad_card(f'finial folded petal {i}',q,4,(0,0,-.018),roots['finial'])
 annulus('finial top gold paper disk',.13,.015,8.17,.025,4,roots['finial'],n=24)

bpy.context.scene.unit_settings.system='METRIC'
stem='temple_v2_1' if FINAL else 'temple_v2_1_whitebox'
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(stem+'.blend')))

# The saved .blend contains every editable card. Export joins only within each
# stable semantic root; no material or global-node merging crosses a group.
source_counts={name:len([o for o in bpy.data.objects if o.type=='MESH' and o.parent==root])
               for name,root in roots.items()}
for name,root in roots.items():
 objs=[o for o in bpy.data.objects if o.type=='MESH' and o.parent==root]
 if len(objs)>1:
  ids=[o.name for o in objs]
  bpy.ops.object.select_all(action='DESELECT')
  for o in objs:o.select_set(True)
  bpy.context.view_layer.objects.active=objs[0]
  bpy.ops.object.join();objs[0].name=name+' export paper batch'
  objs[0]['sourceComponentCount']=len(ids)
  objs[0]['sourceComponentIds']=json.dumps(ids)
 for ob in bpy.data.objects:
  if ob.type=='MESH' and ob.parent==root:
   for polygon in ob.data.polygons:polygon.material_index=0
bpy.ops.export_scene.gltf(filepath=str(OUT/(stem+'.glb')),export_format='GLB',
                          export_apply=False,export_extras=True,export_yup=True)
files={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in
       (OUT/(stem+'.blend'),OUT/(stem+'.glb'))}
manifest={'version':'P23 A2 R1 Paper Temple V2.1','phase':PHASE,'units':'metres',
          'license':'Original CraftTravel procedural work',
          'roots':list(roots),'pivotsBlenderMetres':pivots,'sourceMeshCounts':source_counts,
          'roofSectorsPerTier':36,'roofProfiles':[list(x[1:5]) for x in roof_data],
          'railCardsByTier':rail_counts,
          'bayTypes':bay_types,
          'hallBays':bay_count,'windowApertures':len(window_centres),
          'windowCentres':window_centres,'connectorSlots':4 if FINAL else 0,
          'atlasSource':'src/p23/assets/architecture-r1/paper_material_v2_1_512.png' if FINAL else None,
          'atlasSha256':hashlib.sha256(ATLAS.read_bytes()).hexdigest() if FINAL else None,
          'files':files}
(OUT/(stem+'_manifest.json')).write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'phase':PHASE,'files':files,'sourceMeshCounts':source_counts,
                  'windowApertures':len(window_centres)}))
