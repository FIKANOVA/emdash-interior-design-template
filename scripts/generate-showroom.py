"""Create a small original architectural maquette using only untextured geometry."""
from pathlib import Path
import struct,json
r=Path(__file__).resolve().parent.parent;out=r/'public/showroom';out.mkdir(parents=True,exist_ok=True)
# A single indexed cube with per-face normals, instanced for each named object.
positions=[];normals=[];indices=[]
faces=[((1,0,0),[(.5,-.5,-.5),(.5,.5,-.5),(.5,.5,.5),(.5,-.5,.5)]),((-1,0,0),[(-.5,-.5,.5),(-.5,.5,.5),(-.5,.5,-.5),(-.5,-.5,-.5)]),((0,1,0),[(-.5,.5,-.5),(-.5,.5,.5),(.5,.5,.5),(.5,.5,-.5)]),((0,-1,0),[(-.5,-.5,.5),(-.5,-.5,-.5),(.5,-.5,-.5),(.5,-.5,.5)]),((0,0,1),[(-.5,-.5,.5),(.5,-.5,.5),(.5,.5,.5),(-.5,.5,.5)]),((0,0,-1),[(.5,-.5,-.5),(-.5,-.5,-.5),(-.5,.5,-.5),(.5,.5,-.5)])]
for normal,verts in faces:
 i=len(positions)//3
 for vertex in verts:positions.extend(vertex);normals.extend(normal)
 indices.extend([i,i+1,i+2,i,i+2,i+3])
p=struct.pack('<'+'f'*len(positions),*positions);n=struct.pack('<'+'f'*len(normals),*normals);ix=struct.pack('<'+'H'*len(indices),*indices);binary=p+n+ix
materials=[{'name':name,'pbrMetallicRoughness':{'baseColorFactor':colour,'metallicFactor':0,'roughnessFactor':.9}} for name,colour in [('limewash',[.88,.84,.76,1]),('oak',[.49,.34,.22,1]),('linen',[.72,.65,.53,1]),('sand',[.81,.76,.66,1]),('charcoal',[.1,.095,.085,1])]]
objects=[('Floor',[0,-.12,0],[6,.2,4.8],0),('Rear wall',[0,1.35,-2.35],[6,2.7,.14],0),('Side wall',[-2.95,1.35,-.6],[.14,2.7,3.4],3),('Sofa seat',[.6,.48,-1.1],[2.8,.4,.95],2),('Sofa back',[.6,.9,-1.52],[2.8,.65,.18],2),('Sofa left arm',[-.85,.75,-1.1],[.22,.6,1.1],2),('Sofa right arm',[2.05,.75,-1.1],[.22,.6,1.1],2),('Coffee table top',[.5,.5,.55],[1.8,.12,.8],1),('Table support left',[-.1,.24,.55],[.13,.48,.7],1),('Table support right',[1.1,.24,.55],[.13,.48,.7],1),('Woven rug',[.5,.007,.2],[3.7,.02,2.7],3),('Low cabinet',[-2.35,.45,-1.4],[.75,.8,1.4],1),('Wall study',[.7,1.85,-2.24],[1.5,.72,.06],3),('Wall study inset',[.7,1.85,-2.20],[1.05,.4,.025],4)]
nodes=[{'name':name,'mesh':mat,'translation':pos,'scale':scale} for name,pos,scale,mat in objects]
g={'asset':{'version':'2.0','generator':'Fikanova original procedural architectural maquette'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':[{'name':m['name']+' geometry','primitives':[{'attributes':{'POSITION':0,'NORMAL':1},'indices':2,'material':i}]} for i,m in enumerate(materials)],'materials':materials,'buffers':[{'byteLength':len(binary)}],'bufferViews':[{'buffer':0,'byteOffset':0,'byteLength':len(p),'target':34962},{'buffer':0,'byteOffset':len(p),'byteLength':len(n),'target':34962},{'buffer':0,'byteOffset':len(p)+len(n),'byteLength':len(ix),'target':34963}],'accessors':[{'bufferView':0,'componentType':5126,'count':24,'type':'VEC3','min':[-.5,-.5,-.5],'max':[.5,.5,.5]},{'bufferView':1,'componentType':5126,'count':24,'type':'VEC3'},{'bufferView':2,'componentType':5123,'count':36,'type':'SCALAR'}]}
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);binary+=b'\0'*((-len(binary))%4);glb=struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary;(out/'fold-room.glb').write_bytes(glb)
(r/'scripts/generate-showroom.py').write_text(Path(__file__).read_text().replace("r=Path(__file__).resolve().parent.parent","r=Path(__file__).resolve().parent.parent"))
print('Original GLB:',len(glb),'bytes,',len(nodes),'named objects; no external textures or client assets')
