# From sculpture to game: fewer triangles, and the detail goes into three pictures that are read straight from the shape.
import sys,ctypes as C,numpy as np,xatlas,fast_simplification as fs,json,struct,io
from PIL import Image; from scipy.ndimage import binary_dilation,distance_transform_edt
name,tris,size,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; d=np.load(f"/tmp/{name}.npz"); L=C.CDLL(f"./{name}.so"); P=lambda a:a.ctypes.data_as(C.c_void_p)
v,f=d["v"],d["f"]; v,f=fs.simplify(v,f,target_count=tris*3,agg=3); v,f=fs.simplify(v,f,target_count=tris,agg=8); v=v.astype(np.float32); f=f.astype(np.uint32)
def paint(p):
    p=np.ascontiguousarray(p,np.float32); c=np.zeros((len(p),5),np.float32); n=np.zeros((len(p),3),np.float32); L.paint(P(p),len(p),P(c),P(n)); return c,n
def fn(v,f): return np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
_,n=paint(v)
if (np.einsum('ij,ij->i',fn(v,f),n[f].sum(1))<0).mean()>.5: f=f[:,::-1].copy()
a=fn(v,f); vn=np.zeros_like(v); [np.add.at(vn,f[:,k],a) for k in range(3)]; vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9
at=xatlas.Atlas(); at.add_mesh(v,f,vn); po=xatlas.PackOptions(); po.resolution=size; po.padding=4; po.bilinear=True; co=xatlas.ChartOptions(); co.max_iterations=4; co.normal_deviation_weight=3.0; co.max_cost=1.4; at.generate(co,po); vm,idx,uv=at[0]; v,vn=v[vm],vn[vm].astype(np.float32); f=idx.astype(np.uint32); uv=uv.astype(np.float32); print("tris",len(f),"verts",len(v),"use",round(at.utilization,2) if not hasattr(at.utilization,'__len__') else at.utilization)
# tangents
e1,e2=v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]; u1,u2=uv[f[:,1]]-uv[f[:,0]],uv[f[:,2]]-uv[f[:,0]]; det=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1]; r=1/np.where(abs(det)<1e-12,1e-12,det); T=(e1*u2[:,1:]-e2*u1[:,1:])*r[:,None]; Bt=(e2*u1[:,:1]-e1*u2[:,:1])*r[:,None]
tg=np.zeros_like(v);bt=np.zeros_like(v); [(np.add.at(tg,f[:,k],T),np.add.at(bt,f[:,k],Bt)) for k in range(3)]; tg-=vn*np.einsum('ij,ij->i',tg,vn)[:,None]; tg/=np.linalg.norm(tg,axis=1,keepdims=True)+1e-9; w=np.where(np.einsum('ij,ij->i',np.cross(vn,tg),bt)<0,-1,1).astype(np.float32)
# which triangle covers each point of the picture
N=size; own=np.full((N,N),-1); bc=np.zeros((N,N,3),np.float32); px=uv*N-.5
over=0; vf=[[] for _ in range(len(v))]
for i,t in enumerate(f): [vf[k].append(i) for k in t]
nb=lambda i:[x for k in f[i] for x in vf[k]]
for i,t in enumerate(f):
    A,B,D=px[t]; x0,y0=np.floor(np.minimum(np.minimum(A,B),D)).astype(int)-1; x1,y1=np.ceil(np.maximum(np.maximum(A,B),D)).astype(int)+2; x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,N),min(y1,N); X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); q=(B[0]-A[0])*(D[1]-A[1])-(D[0]-A[0])*(B[1]-A[1])
    if abs(q)<1e-9: continue
    b=((X-A[0])*(D[1]-A[1])-(D[0]-A[0])*(Y-A[1]))/q; c=((B[0]-A[0])*(Y-A[1])-(X-A[0])*(B[1]-A[1]))/q; g=1-b-c; ok=(b>-.02)&(c>-.02)&(g>-.02); s=own[y0:y1,x0:x1]; over+=int(((b>.05)&(c>.05)&(g>.05)&(s>=0)&~np.isin(s,nb(i))).sum()); ok&=(s<0); s[ok]=i; bc[y0:y1,x0:x1][ok]=np.stack([g,b,c],-1)[ok]
print('overlap',over); M=own>=0; t=f[own[M]]; b=bc[M][:,:,None]; p=(v[t]*b).sum(1); nn=(vn[t]*b).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); tt=(tg[t]*b).sum(1); ww=w[t[:,0]]
# walk to the real surface along the normal
L.dist.argtypes=[C.c_void_p,C.c_int,C.c_void_p]; p=np.ascontiguousarray(p,np.float32); dd=np.zeros(len(p),np.float32); q=p.copy()
for _ in range(7): L.dist(P(q),len(q),P(dd)); q=np.ascontiguousarray(q-nn*np.clip(dd,-.02,.02)[:,None]*.8,np.float32)
far=np.linalg.norm(q-p,axis=1)>.05; q[far]=p[far]; col,n=paint(q); back=np.einsum('ij,ij->i',n,nn)<.1; n[back]=nn[back]
tt-=nn*np.einsum('ij,ij->i',tt,nn)[:,None]; tt/=np.linalg.norm(tt,axis=1,keepdims=True)+1e-9; bb=np.cross(nn,tt)*ww[:,None]; nt=np.stack([np.einsum('ij,ij->i',n,k) for k in(tt,bb,nn)],1); nt/=np.linalg.norm(nt,axis=1,keepdims=True)
_,near=distance_transform_edt(~M,return_indices=True)
def pic(val,fmt,ql,side):
    im=np.zeros((N,N,3),np.float32); im[M]=val; im=im[near[0],near[1]]; k=io.BytesIO(); Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).resize((side,side),Image.LANCZOS).save(k,fmt,quality=ql,method=6); return k.getvalue()
# the other face, with its eyes shut and its mouth open, is only kept where it changes
L.mode(1); other,_=paint(q); L.mode(0); reg=np.zeros(len(q),np.float32); L.region(P(q),len(q),P(reg)); near_=np.zeros((N,N),bool); near_[M]=reg>0; near_=binary_dilation(near_,iterations=size//64); other=np.where(near_[M][:,None],other[:,:3],col[:,:3].mean(0))
W=np.zeros((len(v),6),np.float32); vv=np.ascontiguousarray(v,np.float32); L.weights(P(vv),len(v),P(W)); W[W<.004]=0; W/=W.sum(1,keepdims=True); order=np.argsort(-W,1)[:,:4].astype(np.uint8); WW=np.take_along_axis(W,order.astype(int),1); WW=np.round(WW/WW.sum(1,keepdims=True)*255).astype(int); WW[:,0]+=255-WW.sum(1); order[WW==0]=0
half=size//2; imgs=[pic(col[:,:3],"WEBP",82,size),pic(nt*.5+.5,"WEBP",80,size*3//4),pic(np.stack([reg,col[:,3],col[:,4]],1),"WEBP",84,half),pic(other,"WEBP",80,size)]
L.body.restype=C.c_float; Y=L.body(); BONES=[("body",(0,0,0)),("head",(0,1.16*Y,0)),("arm",(-.40,1.06*Y,0)),("cup",(.40,1.06*Y,0)),("legL",(-.23,.42*Y,0)),("legR",(.23,.42*Y,0))]; IB=np.stack([np.eye(4,dtype=np.float32) for _ in BONES])
for k,(_,b) in enumerate(BONES): IB[k,3,:3]=[-x for x in b]
s8=lambda a:np.round(np.clip(a,-1,1)*127).astype(np.int8); pad=lambda a:np.c_[a,np.zeros(len(a),a.dtype)]
att=[("POSITION",v,5126,"VEC3",0),("NORMAL",pad(s8(vn)),5120,"VEC3",1),("TANGENT",s8(np.c_[tg,w]),5120,"VEC4",1),("TEXCOORD_0",np.round(np.clip(uv,0,1)*65535).astype(np.uint16),5123,"VEC2",1),("JOINTS_0",order,5121,"VEC4",0),("WEIGHTS_0",WW.astype(np.uint8),5121,"VEC4",1)]
blob=b"";views=[];acc=[]
def put(x,**more):
    global blob
    blob+=b"\0"*(-len(blob)%4); views.append({"buffer":0,"byteOffset":len(blob),"byteLength":len(x),**more}); blob+=x; return len(views)-1
for n_,a,ct,ty,nm in att: acc.append({"bufferView":put(a.tobytes(),target=34962,byteStride=a.shape[1]*a.itemsize),"componentType":ct,"count":len(v),"type":ty,**({"normalized":True} if nm else {}),**({"min":v.min(0).tolist(),"max":v.max(0).tolist()} if n_=="POSITION" else {})})
f16=f.astype(np.uint16); assert len(v)<65536; acc.append({"bufferView":put(f16.tobytes(),target=34963),"componentType":5123,"count":int(f.size),"type":"SCALAR"}); acc.append({"bufferView":put(IB.tobytes()),"componentType":5126,"count":6,"type":"MAT4"})
pics=[put(i) for i in imgs]; blob+=b"\0"*(-len(blob)%4)
J={"asset":{"version":"2.0","generator":"tools/sculpt"},"extensionsUsed":["EXT_texture_webp","KHR_mesh_quantization"],"extensionsRequired":["KHR_mesh_quantization"],"scene":0,"scenes":[{"nodes":[0,1]}],"skins":[{"joints":[1,2,3,4,5,6],"inverseBindMatrices":7,"skeleton":1}],"nodes":[{"mesh":0,"skin":0,"name":name}]+[{"name":n,"translation":list(b),**({"children":[2,3,4,5,6]} if n=="body" else {})} for n,b in BONES],"meshes":[{"primitives":[{"attributes":{a[0]:i for i,a in enumerate(att)},"indices":6,"material":0}]}],"materials":[{"name":name,"pbrMetallicRoughness":{"baseColorTexture":{"index":0},"metallicRoughnessTexture":{"index":2}},"normalTexture":{"index":1},"emissiveTexture":{"index":3}}],"textures":[{"extensions":{"EXT_texture_webp":{"source":i}},"sampler":0} for i in range(4)],"samplers":[{"magFilter":9729,"minFilter":9987}],"images":[{"bufferView":k,"mimeType":"image/webp"} for k in pics],"accessors":acc,"bufferViews":views,"buffers":[{"byteLength":len(blob)}]}
j=json.dumps(J,separators=(",",":")).encode(); j+=b" "*(-len(j)%4); open(out,"wb").write(struct.pack("<4sII",b"glTF",2,28+len(j)+len(blob))+struct.pack("<I4s",len(j),b"JSON")+j+struct.pack("<I4s",len(blob),b"BIN\0")+blob); print(out,round(len(open(out,'rb').read())/1e3),"KB pictures",[round(len(i)/1e3) for i in imgs],"bones",W.max(0).round(1),"face",round(float((reg>0).mean()),3))
