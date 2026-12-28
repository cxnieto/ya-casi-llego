// Doré, the golden frog: a raincoat, rubber boots and the widest smile of the four.
#include "cute.h"
#define BY .86f
#define BACK -.55f
static V GOLD,GOLD2,PALE,SPOT,COAT,COAT2,LINE,BOOT,BOOT2,BTN,IRIS,PAD;
void setup(){base();GOLD=hex(0xffcf33);GOLD2=hex(0xf0ab16);PALE=hex(0xfff6cc);SPOT=hex(0x5a3527);COAT=hex(0xff7d42);COAT2=hex(0xe55f28);LINE=hex(0xfff0dc);BOOT=hex(0x1fbfa5);BOOT2=hex(0x12907c);BTN=hex(0xfff0dc);IRIS=hex(0xc2571a);PAD=hex(0xffe48a);}
static V skin(V p,const float(*D)[4],int n){V c=GOLD;for(int i=0;i<n;i++){float d=len(sub(p,v(D[i][0],D[i][1],D[i][2])))-D[i][3]+.010f*noise(v(p.x*5,p.y*5,p.z*5));c=mixv(SPOT,c,ss(-.008f,.008f,d));}return c;}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;const float bump=0;
  // ---- Legs and boots
  static const float L[3][4]={{.42f,.42f,.17f,.07f},{-.40f,.36f,-.14f,.08f},{.30f,.35f,-.20f,.06f}};
  o=mk(ell(p,v(0,.52f,0),v(.45f,.25f,.40f)),skin(p,L,3),.45f,0);
  {S b=leg(q,BOOT,BOOT);b.d-=.014f;b.r=.18f;if(p.y<.052f){b.c=BOOT2;b.d-=.012f;b.r=.5f;}b=un(b,mk(tor(sub(q,v(.232f,.325f,.012f)),.198f,.034f),BOOT2,.2f,0),.006f);o=un(o,b,.004f);}
  // ---- Belly and raincoat
  float body=smin(ell(p,v(0,.80f,.0f),v(.51f,.46f,.43f)),ell(p,v(0,1.10f,-.02f),v(.39f,.25f,.33f)),.12f);body=smin(body,ell(p,v(0,.72f,.09f),v(.46f,.35f,.41f)),.10f);S b=mk(body+bump,PALE,.45f,0);o=un(o,b,.03f);
  float flare=.10f*ss(.80f,.38f,p.y);float an=atan2f(p.x,p.z);float cl_=smin(body-.030f,ell(p,v(0,.56f,.0f),v(.53f,.36f,.47f)),.12f)-flare*.35f+(.010f*sinf(an*9+1)+.004f*sinf(an*17))*ss(.85f,.40f,p.y);
  float hem=.385f+.016f*sinf(an*4);float open=p.z>0?ax-.050f-.09f*ss(.75f,.36f,p.y)-.13f*ss(.98f,1.17f,p.y):1;float cut=mx(hem-p.y,-open);S c=mk(smax(cl_,cut,.016f),COAT,.30f,0);c.d=mx(c.d,-(cl_+.055f));float e=fabsf(cut+.030f);if(e<.0045f&&fabsf(sinf((p.y+an*.4f)*120))>.4f){c.d+=.004f;c.c=LINE;}
  {V k=ry(sub(q,v(.345f,.585f,.375f)),.72f);float pb=box_(k,v(.105f,.080f,.035f),.022f);c=un(c,mk(pb,COAT,.3f,0),.010f);V f=sub(k,v(0,.060f,.012f));c=un(c,mk(box_(f,v(.115f,.034f,.036f),.018f),COAT2,.3f,0),.004f);c=un(c,mk(cyl(v(f.x,f.z-.040f,f.y+.008f),.018f,.008f,.005f),BTN,.25f,0),.002f);}
  for(int i=0;i<3;i++){float y=.98f-i*.175f;V k=sub(p,v(.088f+.012f*i*i*.5f,y,0));if(p.z>0){float d=mx(sqrtf(k.x*k.x+k.y*k.y)-.036f,fabsf(cl_-.006f)-.014f);d-=.006f;S t=mk(d,BTN,.22f,0);if(len(v(fabsf(k.x)-.011f,k.y,0))<.006f)t.c=COAT2;c=un(c,t,.002f);}}
  o=un(o,c,.004f);
  // hood, folded behind the neck
  {V n=rx(sub(p,v(0,1.155f,-.06f)),-.32f);float d=tor(v(n.x*.98f,n.y*.78f,n.z*1.05f),.405f,.095f)+.008f*sinf(atan2f(n.x,n.z)*7);if(p.z>.18f)d=smax(d,.13f-ax,.03f);S h=mk(d,COAT,.32f,0);h=un(h,mk(ell(p,v(0,1.02f,-.44f),v(.30f,.25f,.13f)),COAT2,.32f,0),.06f);o=un(o,h,.01f);for(int s=-1;s<=1;s+=2){V a=v(s*.145f,1.09f,.375f),b2=v(s*.165f,.90f,.455f);S r=mk(cone_(p,a,b2,.013f,.013f,0),LINE,.8f,0);r=un(r,mk(ell(p,add(b2,v(0,-.02f,0)),v(.022f,.032f,.022f)),COAT2,.3f,0),.004f);o=un(o,r,.003f);}}
  // ---- Arms: sleeves and hands with round pads
  {S a=arm(q,GOLD);V dir=sub(HA,SH);float l=len(dir);dir=mul(dir,1/l);float w=dot(sub(q,SH),dir),s=smax(cone_(q,SH,add(SH,mul(dir,l*.72f)),.192f,.200f,0),w-l*.64f,.02f);DA=mn(a.d,s);DC=9;o=un(o,a,.01f);S c=mk(s,COAT,.30f,0);if(w>l*.52f)c.c=COAT2;o=un(o,c,.045f);}
  // ---- Head
  S trunk=o;const float HS=1.20f;V h=mul(sub(p0,v(0,1.605f,.02f)),1/HS);h=rz(h,.04f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,-.02f,-.01f),v(.80f,.525f,.625f));hd=smin(hd,ell(h,v(0,-.17f,.17f),v(.66f,.33f,.50f)),.14f);hd=smin(hd,ell(hq,v(.385f,.36f,.12f),v(.270f,.255f,.250f)),.07f);
  static const float K[7][4]={{.05f,.47f,-.20f,.115f},{-.32f,.33f,-.42f,.105f},{.40f,.20f,-.48f,.13f},{-.66f,.10f,-.25f,.10f},{.70f,.16f,-.12f,.075f},{.10f,.10f,-.62f,.12f},{-.02f,.49f,.12f,.055f}};
  S f=mk(hd,skin(h,K,7),.45f,0);f.c=mixv(f.c,PALE,ss(.015f,-.015f,ell(h,v(0,-.215f,.36f),v(.50f,.255f,.36f))));mouth(h,.200f,-.195f,.070f,0,&f);blush(hq,.540f,-.085f,.125f,&f);{float n=len(v((hx-.050f)/.018f,(h.y+.035f)/.016f,0));if(h.z>.4f)f.c=mixv(SPOT,f.c,ss(.7f,1.1f,n));}eyes(h,hq,.385f,.375f,.178f,hex(0xc8791c),GOLD,&f);o=f;
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  return o;}
#include "rig.h"
