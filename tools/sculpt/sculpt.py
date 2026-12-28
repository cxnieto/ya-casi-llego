import ctypes as C,numpy as np,sys,time
from skimage.measure import marching_cubes
name,st,out=sys.argv[1],float(sys.argv[2]),sys.argv[3]
L=C.CDLL(f"./{name}.so"); F=np.ctypeslib.ndpointer(np.float32,flags="C")
lo=np.array([-1.42,-.03,-1.15],np.float32); hi=np.array([1.42,2.95,1.75],np.float32); n=np.ceil((hi-lo)/st).astype(int); t=time.time()
a=np.zeros((n[2],n[1],n[0]),np.float32); L.field(lo.ctypes.data_as(C.c_void_p),C.c_float(st),int(n[0]),int(n[1]),int(n[2]),a.ctypes.data_as(C.c_void_p)); print("field",n,round(time.time()-t,1))
v,f,_,_=marching_cubes(a,0); v=(v[:,::-1]*st+lo).astype(np.float32).copy(); 
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
k,l=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2),False); big=np.bincount(l).argmax(); keep=l==big; print("bodies",k,"kept",keep.mean().round(4))
idx=np.cumsum(keep)-1; f=idx[f[keep[f].all(1)]]; v=v[keep]
col=np.zeros((len(v),5),np.float32); nor=np.zeros((len(v),3),np.float32); L.paint(v.ctypes.data_as(C.c_void_p),len(v),col.ctypes.data_as(C.c_void_p),nor.ctypes.data_as(C.c_void_p)); print(len(v),len(f),round(time.time()-t,1)); np.savez(out,v=v,f=f.astype(np.int32),c=col,n=nor)
