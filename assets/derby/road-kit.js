import {T} from '../probox3d/kit.js';

// Local Blender export contract for static roadside assets, not a general
// glTF loader. One identity node. Tightly packed, indexed, vertex-coloured
// triangles; the caller supplies already-cached textures by material name.
export async function loadRoadKit(url,textures={}){
 const res=await fetch(url);
 if(!res.ok)throw Error('Road asset unavailable');
 const raw=await res.arrayBuffer(),dv=new DataView(raw);
 if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2)throw Error('Expected GLB 2');
 const size=dv.getUint32(12,true),bin=size+28;
 const file=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,size)));
 const node=file.nodes[0];
 if(file.nodes.length!==1||node.mesh!==0||node.matrix||node.scale||node.translation||node.rotation)throw Error('Apply transforms before exporting the kit');
 const fields={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
 function attr(i){
  const f=file.accessors[i],v=file.bufferViews[f.bufferView];
  const Type=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[f.componentType];
  if(!Type||!fields[f.type]||v.byteStride||v.buffer!==0||f.sparse)throw Error('Unsupported kit layout');
  return new T.BufferAttribute(new Type(raw,bin+(v.byteOffset||0)+(f.byteOffset||0),f.count*fields[f.type]),fields[f.type],!!f.normalized);
 }
 const root=new T.Group();root.name=node.name;
 for(const part of file.meshes[0].primitives){
  if((part.mode??4)!==4)throw Error('Expected triangles');
  const src=file.materials[part.material],pbr=src.pbrMetallicRoughness,a=part.attributes;
  const geom=new T.BufferGeometry();
  geom.setIndex(attr(part.indices));
  for(const [key,id] of Object.entries({position:a.POSITION,normal:a.NORMAL,uv:a.TEXCOORD_0,color:a.COLOR_0}))geom.setAttribute(key,attr(id));
  const uv=geom.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
  const mat=new T.MeshStandardMaterial({map:textures[src.name]||null,vertexColors:true,
   metalness:pbr.metallicFactor,roughness:pbr.roughnessFactor,side:src.doubleSided?T.DoubleSide:T.FrontSide});
  const obj=new T.Mesh(geom,mat);obj.name=src.name;obj.castShadow=obj.receiveShadow=true;
  root.add(obj);
 }
 return root;
}
