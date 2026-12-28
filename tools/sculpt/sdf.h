// A character is one closed surface: every part is a distance, and the parts melt into each other.
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float x,y,z;}V; typedef struct{float d;V c;float r,m;}S; // distance, color, roughness, metal
static inline V v(float x,float y,float z){V a={x,y,z};return a;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float len(V a){return sqrtf(dot(a,a));} static inline V mixv(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static V hex(unsigned h){float c[3]={(h>>16&255)/255.f,(h>>8&255)/255.f,(h&255)/255.f};return v(c[0],c[1],c[2]);}
static inline V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,c*p.y+s*p.z,-s*p.y+c*p.z);} static inline V ry(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x-s*p.z,p.y,s*p.x+c*p.z);} static inline V rz(V p,float a){float c=cosf(a),s=sinf(a);return v(c*p.x+s*p.y,-s*p.x+c*p.y,p.z);}
static inline float ell(V p,V c,V r){p=sub(p,c);float k0=len(v(p.x/r.x,p.y/r.y,p.z/r.z)),k1=len(v(p.x/(r.x*r.x),p.y/(r.y*r.y),p.z/(r.z*r.z)));return k1<1e-6f?-mn(r.x,mn(r.y,r.z)):k0*(k0-1)/k1;}
static inline float cone_(V p,V a,V b,float r1,float r2,float*t){V pa=sub(p,a),ba=sub(b,a);float h=cl(dot(pa,ba)/dot(ba,ba),0,1);if(t)*t=h;return len(sub(pa,mul(ba,h)))-(r1+(r2-r1)*h);}
static inline float box_(V p,V b,float r){V q=v(fabsf(p.x)-b.x+r,fabsf(p.y)-b.y+r,fabsf(p.z)-b.z+r);return len(v(mx(q.x,0),mx(q.y,0),mx(q.z,0)))+mn(mx(q.x,mx(q.y,q.z)),0)-r;}
static inline float tor(V p,float R,float r){float q=sqrtf(p.x*p.x+p.z*p.z)-R;return sqrtf(q*q+p.y*p.y)-r;}
static inline float cyl(V p,float r,float h,float k){float a=sqrtf(p.x*p.x+p.z*p.z)-r+k,b=fabsf(p.y)-h+k;return mn(mx(a,b),0)+sqrtf(mx(a,0)*mx(a,0)+mx(b,0)*mx(b,0))-k;}
static inline float h1(float n){n=sinf(n*127.1f)*43758.547f;return n-floorf(n);}
static inline float h3(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777215.f;}
static float noise(V p){int X=floorf(p.x),Y=floorf(p.y),Z=floorf(p.z);float x=p.x-X,y=p.y-Y,z=p.z-Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
#define L(a,b,t) ((a)+((b)-(a))*(t))
return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),x),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),x),y),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),x),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),x),y),z)*2-1;}
// Union: colors stay crisp while the shape melts by k.
static inline S un(S a,S b,float k){if(k<=0)return a.d<b.d?a:b;float h=cl(.5f+.5f*(b.d-a.d)/k,0,1);S o;o.d=b.d+(a.d-b.d)*h-k*h*(1-h);float t=ss(.35f,.65f,h);o.c=mixv(b.c,a.c,t);o.r=b.r+(a.r-b.r)*t;o.m=b.m+(a.m-b.m)*t;return o;}
static inline float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h);}
static inline float smax(float a,float b,float k){return -smin(-a,-b,k);}
static inline S mk(float d,V c,float r,float m){S s={d,c,r,m};return s;}
// Carved locks of hair: staggered drops that lie over the next row. u goes around, w goes along the hair.
static float locks(float u,float w,float n,float size,float seed){float best=0;for(int k=0;k<2;k++){float row=floorf(w/size)-k,off=h1(row+seed)*1.0f,cu=u*n+off,ci=floorf(cu),j=h1(ci*3.7f+row*11.3f+seed);float fu=(cu-ci-.5f)*2+(j-.5f)*.5f*0,l=(w/size-row)/(1.25f+.5f*j);if(l<0||l>1)continue;float width=1-powf(l,3.0f);float e=1-fabsf(fu)/mx(width,.02f);if(e<0)continue;float hgt=powf(e,.55f)*(.35f+.65f*l)*(.75f+.5f*j);hgt+=.13f*e*sinf(fu*13+j*20);best=mx(best,hgt);}return best;}
