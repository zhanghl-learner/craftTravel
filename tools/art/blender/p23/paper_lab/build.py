"""P23 R2-A: four paper-first craft coupons. Blender 5.3.1; no network.
Run Blender --background --python tools/art/blender/p23/paper_lab/build.py
All dimensions are metres. Source outlines, folds and cells are preserved in manifest.json.
"""
import bpy, hashlib, json, math, random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'src/p23/assets/paper-lab'
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
SEED = 2302
COLORS = [('#F2E8D5', 'ivory face'), ('#365E8D', 'mineral blue'),
          ('#B34D40', 'cinnabar red'), ('#38694F', 'pine teal'),
          ('#D5A44D', 'ginkgo gold'), ('#E6D8BD', 'warm paper core')]
SIZE = 512

def linear(v):
    v = v / 255
    return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4

rng = random.Random(SEED)
image = bpy.data.images.new('Paper Material V2 | generated fibre atlas', width=SIZE, height=SIZE, alpha=True)
pixels = []
for y in range(SIZE):
    band = min(len(COLORS)-1, y * len(COLORS) // SIZE)
    # Blender's PNG writer stores these image pixel values directly as sRGB
    # bytes. Pre-linearising here would double-darken the exported GLB atlas.
    base = [int(COLORS[band][0][k:k+2], 16)/255 for k in (1, 3, 5)]
    for x in range(SIZE):
        low = .010*math.sin(x*.052+y*.031)+.007*math.cos(x*.023-y*.044)
        fibre = .004*math.sin(y*1.76+x*.14) + rng.uniform(-.003,.003)
        # Short bright fibres, deterministic and subdued in a game-scale view.
        fleck = .014 if ((x*113+y*173+SEED) % 997 < 2) else 0
        d = low+fibre+fleck
        pixels.extend([min(1,max(0,c*(1+d))) for c in base]+[1])
image.pixels[:] = pixels
image.filepath_raw = str(OUT/'paper_material_v2_512.png')
image.file_format = 'PNG'
image.save()

materials=[]
for i,(hexcode,label) in enumerate(COLORS):
    m=bpy.data.materials.new(label)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Metallic'].default_value=0
    p.inputs['Roughness'].default_value=.98
    t=m.node_tree.nodes.new('ShaderNodeTexImage')
    t.image=image
    t.interpolation='Linear'
    m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color'])
    m.diffuse_color=tuple(linear(int(hexcode[k:k+2],16)) for k in (1,3,5))+(1,)
    m['atlasBand']=i
    materials.append(m)

def group(name,xy):
    o=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(o)
    o.location=(xy[0],xy[1],0)
    return o

fold=group('foldedSheet',(-2.7,2.3))
layer=group('layeredCard',(2.7,2.3))
cut=group('cutoutSheet',(-2.7,-2.3))
tab=group('tabAndSlot',(2.7,-2.3))

def mesh(name,vertices,faces,face_mats,parent):
    me=bpy.data.meshes.new(name)
    me.from_pydata(vertices,[],faces)
    me.update()
    for m in materials: me.materials.append(m)
    for p,idx in zip(me.polygons,face_mats): p.material_index=idx
    uv=me.uv_layers.new(name='paperUV')
    for p in me.polygons:
        band=p.material_index
        for li in p.loop_indices:
            x,y,z=me.vertices[me.loops[li].vertex_index].co
            u=(x*.22+.5)%1
            v=((y if abs(p.normal.z)>.55 else z)*.18+.5)%1
            uv.data[li].uv=(u,(band+.12+v*.76)/len(materials))
    o=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(o)
    o.parent=parent
    return o

def grid_sheet(name,nx,ny,cell,occupied,z,thickness,face,parent,offset=(0,0)):
    """A connected, closed thin sheet. Missing cells become real through holes."""
    verts=[]; indices={};faces=[];face_mats=[]
    def index(ix,iy,side):
        key=(ix,iy,side)
        if key not in indices:
            indices[key]=len(verts)
            verts.append(((ix-nx/2)*cell+offset[0],(iy-ny/2)*cell+offset[1],z-(thickness if side else 0)))
        return indices[key]
    for i,j in sorted(occupied):
        a,b,c,d=index(i,j,0),index(i+1,j,0),index(i+1,j+1,0),index(i,j+1,0)
        aa,bb,cc,dd=index(i,j,1),index(i+1,j,1),index(i+1,j+1,1),index(i,j+1,1)
        faces.extend(((a,b,c,d),(dd,cc,bb,aa)))
        face_mats.extend((face,0))
        for di,dj,quad in ((0,-1,(a,aa,bb,b)),(1,0,(b,bb,cc,c)),
                           (0,1,(c,cc,dd,d)),(-1,0,(d,dd,aa,a))):
            if (i+di,j+dj) not in occupied:
                faces.append(quad);face_mats.append(5)
    return mesh(name,verts,faces,face_mats,parent)

# One connected sheet with two mountain creases and one valley crease.
# Adjacent top faces share vertices; the folds are actual dihedral angles.
xs=[-1.85,-1.05,-.25,.60,1.55]
zs=[.22,.69,.10,.62,.22]
ys=[-.85,.85]
top=[(x,y,z) for x,z in zip(xs,zs) for y in ys]
verts=top+[(x,y,z-.042) for x,y,z in top]
faces=[];fmat=[]
for i in range(4):
    k=2*i
    faces.append((k,k+2,k+3,k+1));fmat.append(1 if i<2 else 0)
    faces.append((10+k+1,10+k+3,10+k+2,10+k));fmat.append(0)
    faces.extend(((k,10+k,10+k+2,k+2),(k+1,k+3,10+k+3,10+k+1)))
    fmat.extend((5,5))
faces.extend(((0,1,11,10),(8,18,19,9)));fmat.extend((5,5))
fold_obj=mesh('one continuous scored sheet',verts,faces,fmat,fold)
fold_obj['sourceOutline2D']=json.dumps([[-1.85,-.85],[1.55,-.85],[1.55,.85],[-1.85,.85]])
fold_obj['folds2D']=json.dumps([{'x':x,'kind':k} for x,k in [(-1.05,'mountain'),(-.25,'valley'),(.60,'mountain')]])

# Seven separately cut cards, each with a stepped rather than solid-block outline.
for level in range(7):
    nx,ny=17-level*2,11-level
    occ={(i,j) for i in range(nx) for j in range(ny)
         if not (i in (0,nx-1) and j in (0,ny-1))}
    card=grid_sheet(f'ivory die-cut card {level+1}',nx,ny,.17,occ,.095+level*.072,.040,0,layer)
    card['cutCells']=len(occ)

# A continuous red die-cut sheet; omitted cells are actual through apertures.
nx,ny=23,17
holes={(i,j) for i in range(nx) for j in range(ny)
       if (abs(i-11)+abs(j-8)<=3 or
           (abs(i-5)<=1 and abs(j-4)<=1) or (abs(i-17)<=1 and abs(j-4)<=1) or
           (abs(i-5)<=1 and abs(j-12)<=1) or (abs(i-17)<=1 and abs(j-12)<=1))}
occ={(i,j) for i in range(nx) for j in range(ny) if (i,j) not in holes}
cut_obj=grid_sheet('single pierced cinnabar card',nx,ny,.13,occ,.18,.045,2,cut)
cut_obj['sourceHoles2D']=json.dumps(sorted([list(p) for p in holes]))

# Two static arrangements of a slot card and a folded tab card. The assembled
# tongue is 0.23 wide / 0.038 thick in a 0.36 x 0.24 through slot.
def tab_set(label,x,assembled):
    holder=group(label,(0,0));holder.parent=tab;holder.location=(x,0,0)
    nx,ny=15,11
    slot={(i,j) for i in range(6,9) for j in range(5,7)}
    occ={(i,j) for i in range(nx) for j in range(ny) if (i,j) not in slot}
    base=grid_sheet(f'{label} slotted green card',nx,ny,.12,occ,.18,.04,3,holder)
    base['slotSizeMetres']='0.36 x 0.24'
    # Thin vertical profile, front/back and real cut-edge walls.
    outline=[(-.115,-.24),(.115,-.24),(.115,.40),(.53,.54),(.53,.77),
             (.12,.70),(-.12,.70),(-.53,.77),(-.53,.54),(-.115,.40)]
    top=0 if assembled else .70
    v=[(xx,-.019,zz+top) for xx,zz in outline]+[(xx,.019,zz+top) for xx,zz in outline]
    n=len(outline)
    f=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    fm=[1,0]
    for k in range(n):
        l=(k+1)%n
        f.append((k,l,n+l,n+k));fm.append(5)
    blade=mesh(f'{label} folded tongue with two shoulders',v,f,fm,holder)
    blade['sourceOutline2D']=json.dumps(outline)
    blade['folds2D']='shoulders at z=0.40; static bent silhouette'

tab_set('assembled',-.95,True)
tab_set('separated',.95,False)

# The source .blend retains all editable components; the glTF roots retain
# the same four semantic groups. No modifiers or external assets are needed.
bpy.context.scene.unit_settings.system='METRIC'
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'paper_lab_v2.blend'))
# Export-only static batching keeps seven editable source cards in the saved
# .blend and one draw-group in the GLB. The semantic source IDs travel in extras.
cards=[o for o in bpy.data.objects if o.type=='MESH' and o.parent==layer]
assert len(cards)==7
bpy.ops.object.select_all(action='DESELECT')
for card in cards: card.select_set(True)
bpy.context.view_layer.objects.active=cards[0]
bpy.ops.object.join()
cards[0].name='seven paper cards | export batch'
cards[0]['sourceComponentIds']=json.dumps([f'ivory die-cut card {i+1}' for i in range(7)])
bpy.ops.export_scene.gltf(filepath=str(OUT/'paper_lab_v2.glb'),export_format='GLB',export_apply=False,export_extras=True)
files={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in
       [OUT/'paper_lab_v2.blend',OUT/'paper_lab_v2.glb',OUT/'paper_material_v2_512.png']}
manifest={'version':'P23 R2-A Paper Material V2','seed':SEED,'units':'metres',
          'license':'Original CraftTravel procedural work',
          'roots':['foldedSheet','layeredCard','cutoutSheet','tabAndSlot'],
          'palette':[{'hex':c,'name':n} for c,n in COLORS],
          'texture':{'file':'paper_material_v2_512.png','size':[SIZE,SIZE],'channels':'sRGB base colour + alpha',
                     'source':'deterministic generated fibre, low frequency pulp and sparse fleck'},
          'thicknessMetres':[.038,.040,.042,.045],
          'folds2D':[-1.05,-.25,.60],
          'cutoutRemovedCells':sorted([list(p) for p in holes]),
          'slotMetres':[.36,.24],'tongueMetres':[.23,.038],
          'rebuild':'Blender --background --python tools/art/blender/p23/paper_lab/build.py',
          'files':files}
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':files,'roots':manifest['roots']}))
