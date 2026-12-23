"""R1 Gate A1 paper craft coupons. Blender 5.3.1, metres, deterministic seed 231.
Run: Blender --background --python tools/art/blender/p23/craft_samples/build.py
This makes three independent samples; it never reads or overwrites V1 assets.
"""
import bpy, json, math, random, hashlib
from pathlib import Path
from mathutils import Vector

root=Path(__file__).resolve().parents[5]
out=root/'src/p23/assets/craft-samples'; out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
rng=random.Random(231)
img=bpy.data.images.new('shared low contrast paper atlas',width=256,height=512,alpha=True)
palette=[]

def mat(name,color):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Metallic'].default_value=0;p.inputs['Roughness'].default_value=.97
 c=[int(color[i:i+2],16)/255 for i in (1,3,5)]
 c=[v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in c]
 palette.append(c);m['atlasBand']=len(palette)-1
 tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.interpolation='Linear';tex.extension='REPEAT'
 m.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
 return m
white=mat('paper face | rice white','#F2E8D5');cream=mat('paper face | warm bamboo','#D8C29A')
blue=mat('printed layer | mineral blue','#365E8D');blue2=mat('printed layer | blue fold','#46719A')
roofink=mat('printed layer | pale blue paper band','#779AB8')
blueedge=mat('cut edge | blue paper core','#B4B0A2');red=mat('printed layer | cinnabar','#B34D40')
reddark=mat('printed layer | dark window','#743A34');green=mat('printed layer | pine teal','#38694F')
gold=mat('printed layer | ginkgo gold','#D5A44D');core=mat('cut edge | bamboo core','#E6D8BD')
pix=[]
for y in range(512):
 band=min(len(palette)-1,int(y/512*len(palette)))
 for x in range(256):
  grain=rng.uniform(-.018,.018)+.005*math.sin(x*.63+y*.09)
  pix.extend((*[max(0,min(1,c*(1+grain))) for c in palette[band]],1))
img.pixels[:]=pix; img.filepath_raw=str(out/'paper_atlas_256x512.png'); img.file_format='PNG'; img.save()

def group(name):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o)
 o['futurePivot']='candidate local +X; static R1 sample only';return o
roof=group('roofSample');door=group('doorSample');stairs=group('stairSample')

def mesh(name,v,f,m,parent,side=None,first_side=0):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();me.materials.append(m)
 if side:
  me.materials.append(side)
  for p in me.polygons[first_side:]:p.material_index=1
 uv=me.uv_layers.new(name='paperUV')
 for poly in me.polygons:
  for loop in poly.loop_indices:
   x,y,z=me.vertices[me.loops[loop].vertex_index].co
   band=me.materials[poly.material_index]['atlasBand']
   local=((y if abs(poly.normal.z)>.5 else z)*.012+.5)%1
   uv.data[loop].uv=((x*.17+.5)%1,(band+(local*.75+.125))/len(palette))
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.parent=parent
 return o

def box(name,pos,size,m,parent):
 x,y,z=pos;a,b,c=[q/2 for q in size]
 v=[(x+dx*a,y+dy*b,z+dz*c) for dz in (-1,1) for dy in (-1,1) for dx in (-1,1)]
 f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
 return mesh(name,v,f,m,parent)

def rod(name,a,b,w,m,parent):
 a,b=Vector(a),Vector(b);o=box(name,(0,0,0),(w,w,(b-a).length),m,parent)
 o.location=(a+b)/2;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o

# Roof coupon: 70-degree arc, four adjoining die-cut cards. Each radial profile
# changes slope twice and lifts slightly at the outer lip (not a straight cone).
def rpoint(r,a,z):return (-4+r*math.cos(a),r*math.sin(a),z)
profile=[(.48,2.48),(1.28,2.08),(2.20,1.72),(3.03,1.57),(3.22,1.60)]
angles=[math.radians(-125+i*17.5) for i in range(5)]
for i in range(4):
 a,b=angles[i:i+2]; vertices=[]
 for r,z in profile:
  vertices.extend((rpoint(r,a,z),rpoint(r,b,z)))
 vertices += [(x,y,z-.038) for x,y,z in vertices]
 faces=[]
 for j in range(4):
  q=j*2;faces.append((q,q+2,q+3,q+1))
 n=len(profile)*2
 for j in range(4):
  q=j*2;faces.append((n+q+1,n+q+3,n+q+2,n+q))
 for j in range(4):
  q=j*2;faces.extend(((q,n+q,n+q+2,q+2),(q+1,q+3,n+q+3,n+q+1)))
 faces.extend(((0,1,n+1,n),(8,n+8,n+9,9)))
 mesh(f'curved folded roof card {i}',vertices,faces,blue if i%3 else blue2,roof,blueedge,8)
 for r,z in profile[1:4]:
  rod(f'quiet valley seam {i} {r}',rpoint(r,a,z+.008),rpoint(r+.10,a,z-.035),.018,blue,roof)
 for r,z in (profile[2],profile[3]):
  rod(f'pale folded roof print {i} {r}',rpoint(r,a+.018,z+.024),
      rpoint(r,b-.018,z+.024),.045,roofink,roof)
 # Modest countable printed paper tiles, spaced at two radii.
 for r,z in (profile[1],profile[3]):
  for k in (1,2):
   t=a+(b-a)*k/3
   p=rpoint(r,t,z+.013)
   tile=box(f'paper tile {i} {r} {k}',(0,0,0),(.24,.055,.022),blue2,roof)
   tile.location=p
   tile.rotation_euler.z=t+math.pi/2
for i in range(4):
 a,b=angles[i:i+2]
 rod(f'gold laminated eave {i}',rpoint(3.20,a,1.60),rpoint(3.20,b,1.60),.055,gold,roof)
for a in (angles[0],angles[-1]):
 rod(f'folded roof display brace {a}',rpoint(2.75,a,0.04),rpoint(2.75,a,1.61),.075,cream,roof)

# Door coupon: one frame, open grid and two folded/slotted paper columns.
box('red inset backing',(-.25,.10,1.42),(2.18,.045,2.42),reddark,door)
for x in (-1.40,.90):
 box(f'folded red column {x}',(x,-.05,1.50),(.19,.24,2.92),red,door)
 box(f'column lit paper fold {x}',(x-.07,-.19,1.52),(.042,.025,2.83),cream,door)
 box(f'column slit foot {x}',(x,-.07,.12),(.32,.32,.12),red,door)
for x in (-1.07,-.63,-.19,.25,.68):rod(f'cut lattice vertical {x}',(x,-.18,.41),(x,-.18,2.42),.072,red,door)
for z in (.52,1.02,1.52,2.02,2.44):rod(f'cut lattice rail {z}',(-1.13,-.18,z),(.73,-.18,z),.072,red,door)
box('teal folded fascia',(-.25,-.08,3.02),(2.68,.17,.35),green,door)
box('gold printed lower rule',(-.25,-.185,2.87),(2.68,.025,.045),gold,door)
for x in (-1.05,-.25,.55):
 diamond=box(f'original diamond print {x}',(0,0,0),(.12,.027,.12),gold,door)
 diamond.location=(x,-.187,3.06);diamond.rotation_euler.y=math.pi/4
 box(f'paper bracket tab {x}',(x,-.08,2.78),(.28,.38,.12),cream,door)

# Stair coupon: three white die-cut arcuate layers, each with a narrow visible
# paper core; short continuous stair treads and one simplified railing.
def arc(name,x,r0,r1,z0,z1,m):
 n=12;v=[]
 for z in (z0,z1):
  for r in (r0,r1):
   for i in range(n+1):
    a=math.radians(-125+i*70/n)
    v.append((x+r*math.cos(a),r*math.sin(a),z))
 q=n+1;tops=[];bottoms=[];sides=[]
 for i in range(n):
  j=i+1
  tops.append((2*q+i,2*q+j,3*q+j,3*q+i))
  bottoms.append((i,q+i,q+j,j))
  sides.extend(((i,j,2*q+j,2*q+i),(q+i,3*q+i,3*q+j,q+j)))
 return mesh(name,v,tops+bottoms+sides,m,stairs,core,2*n)
for i,(outer,z) in enumerate(((2.90,.18),(2.54,.39),(2.16,.61))):
 arc(f'ivory podium layer {i}',4,0.03,outer,z-.16,z,white)
 arc(f'thin bamboo cut lip {i}',4,outer-.06,outer+.01,z-.025,z+.012,cream)
for i in range(4):
 box(f'continuous white stair tread {i}',(4,-2.30-i*.24,.54-i*.13),(1.58,.26,.10),white,stairs)
for side in (-1,1):
 for j in range(4):
  x=4+side*.86;y=-1.72-j*.35;z=.82-j*.12
  rod(f'paper railing post {side} {j}',(x,y,z),(x,y,z+.38),.09,white,stairs)
  if j:
   rod(f'paper railing beam {side} {j}',(x,y,z+.38),(x,y+.35,z+.50),.075,white,stairs)

# Preserve three independent roots and editable meshes while grouping pieces
# with identical paper/edge materials into a few draw batches per coupon.
batches={}
for ob in list(bpy.data.objects):
 if ob.type=='MESH':batches.setdefault((ob.parent.name,tuple(m.name for m in ob.data.materials)),[]).append(ob)
for (root_name,mats),objects in batches.items():
 if len(objects)<2:continue
 bpy.ops.object.select_all(action='DESELECT')
 for ob in objects:ob.select_set(True)
 bpy.context.view_layer.objects.active=objects[0]
 bpy.ops.object.join();objects[0].name=f'{root_name} | laminated {mats[0]}'

bpy.ops.wm.save_as_mainfile(filepath=str(out/'craft_samples_v1.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'craft_samples_v1.glb'),export_format='GLB',
 export_yup=True,export_normals=True,export_materials='EXPORT',export_extras=True)
manifest={'version':'Paper Material V1 / R1 Gate A1','seed':231,'units':'metres',
 'nodes':['roofSample','doorSample','stairSample'],'fibreTexture':'paper_atlas_256x512.png',
 'textureSize':[256,512],'cardThicknessMetres':.038,
 'rebuild':'Blender --background --python tools/art/blender/p23/craft_samples/build.py',
 'files':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in out.iterdir() if p.suffix in ('.glb','.blend','.png')}}
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2))
