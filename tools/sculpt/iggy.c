// Iggy, the iguana: scales, a crest, a tank top, shorts and the pass of the bus.
#include "cute.h"
#define BY .86f
#define BACK -.40f
static V SKIN,SKIN2,DEEP,BELLY,SPIKE,SPIKE2,TOP,TRIM,SHORT_,SHORT2,CORD,CARD,NAIL,IRIS;
void setup(){base();SKIN=hex(0x5ccf62);SKIN2=hex(0x36a94e);DEEP=hex(0x23803d);BELLY=hex(0xecf8b4);SPIKE=hex(0xff9a3d);SPIKE2=hex(0xffc04a);TOP=hex(0xff5b57);TRIM=hex(0xfff6e8);SHORT_=hex(0x35589c);SHORT2=hex(0x4a72bd);CORD=hex(0x2f9dff);CARD=hex(0xffffff);NAIL=hex(0xf4e2b4);IRIS=hex(0xd98a1c);}
static S spike(V p,V a,V b,float r,int k){V q=sub(p,a),dir=sub(b,a);float l=len(dir);dir=mul(dir,1/l);V flat=v(p.x*1.9f,p.y,p.z),A=v(a.x*1.9f,a.y,a.z),B=v(b.x*1.9f,b.y,b.z);float t,d=cone_(flat,A,B,r,r*.52f,&t)*.62f;(void)q;return mk(d,mixv(k&1?SPIKE:SPIKE2,mul(SPIKE,.86f),ss(.55f,0,t)*.5f),.45f,0);}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;
  // ---- Tail: it comes out of the shorts and curls to a side
  static const float C[9][4]={{0,.48f,-.26f,.25f},{.02f,.34f,-.48f,.215f},{.10f,.22f,-.66f,.185f},{.27f,.155f,-.79f,.160f},{.48f,.14f,-.83f,.138f},{.68f,.17f,-.76f,.115f},{.82f,.27f,-.63f,.092f},{.87f,.42f,-.53f,.070f},{.80f,.55f,-.50f,.042f}};
  float d=9,at=0;for(int i=0;i<8;i++){float t,k=cone_(p,v(C[i][0],C[i][1],C[i][2]),v(C[i+1][0],C[i+1][1],C[i+1][2]),C[i][3],C[i+1][3],&t);if(k<d)at=i+t;d=smin(d,k,.02f);}
  o=mk(d,mixv(SKIN,SKIN2,.85f*ss(.35f,.50f,sinf(at*3.6f))),.55f,0);
  for(int i=0;i<6;i++){float a=.4f+i*1.18f;int k=(int)a;float f=a-k;V c=mixv(v(C[k][0],C[k][1],C[k][2]),v(C[k+1][0],C[k+1][1],C[k+1][2]),f);float r=C[k][3]+(C[k+1][3]-C[k][3])*f;V up=i<4?v(0,.92f,-.38f):v(.75f,.6f,-.1f);S s=spike(sub(p,v(c.x,0,0)),v(0,c.y+up.y*r*.7f,c.z+up.z*r*.7f),v(up.x*.05f,c.y+up.y*(r+.125f-.012f*i),c.z+up.z*(r+.11f)-.03f),.075f-.007f*i,i);o=un(o,s,.02f);}
  // ---- Legs, feet and shorts
  float ang=atan2f(q.x-.235f,q.z-.02f)/6.2832f+.5f;{S l=leg(q,SKIN,DEEP);if(pads(q)<0)l.c=BELLY;o=un(o,l,.02f);}
  float sh=smin(ell(p,v(0,.52f,-.01f),v(.475f,.29f,.42f)),cone_(q,v(.23f,.44f,.01f),v(.245f,.28f,.02f),.245f,.238f,0),.09f)+.006f*sinf(p.y*40+4*noise(v(p.x*4,p.y*3,p.z*4)));sh=mx(sh,.235f-p.y);S so=mk(sh,mixv(SHORT_,SHORT2,.4f+.3f*noise(v(p.x*60,p.y*60,p.z*60))),.9f,0);
  if(fabsf(p.y-.275f)<.005f&&fabsf(sinf(ang*150))>.45f){so.d+=.004f;so.c=hex(0xffc46b);}{V pk=ry(sub(q,v(.40f,.44f,.24f)),.95f);float b=box_(pk,v(.10f,.095f,.03f),.02f);so=un(so,mk(b,SHORT2,.9f,0),.012f);if(fabsf(b+.012f)<.004f&&fabsf(sinf((pk.x+pk.y)*150))>.4f)so.c=hex(0xffc46b);}o=un(o,so,.010f);
  // ---- Body and tank top
  float body=smin(ell(p,v(0,.84f,.0f),v(.475f,.48f,.41f)),ell(p,v(0,1.12f,-.02f),v(.385f,.25f,.32f)),.12f);body=smin(body,ell(p,v(0,.74f,.09f),v(.42f,.34f,.40f)),.10f);
  S sk=mk(body,SKIN,.55f,0);sk.c=mixv(sk.c,BELLY,ss(.02f,-.03f,ell(p,v(0,.95f,.36f),v(.30f,.42f,.30f))));o=un(o,sk,.01f);
  float cloth=body-.024f+.005f*sinf(p.x*19+5*p.y+2.5f*noise(v(p.x*3,p.y*4,p.z*3)))*ss(.95f,.55f,p.y);float hem=.475f+.012f*sinf(p.x*8);
  float hole=len(v((ax-.475f)*1.0f,(p.y-1.10f)*.80f,p.z*.9f))-.215f;float neck=ell(p,v(0,1.27f,.20f),v(.235f,.27f,.36f));
  float cut=mx(mx(-hole,-neck),hem-p.y);S t=mk(smax(cloth,cut,.018f),TOP,.82f,0);if(cut>-.034f)t.c=TRIM;if(fabsf(cut+.036f)<.004f)t.d+=.004f;
  {float r=fabsf(p.y-.72f);if(r<.060f&&cut<-.05f)t.c=TRIM;}o=un(o,t,.006f);
  {S a=arm(q,SKIN);DA=a.d;DC=9;o=un(o,a,.05f);}
  // ---- Head
  S trunk=o;const float HS=1.24f;V h=mul(sub(p0,v(0,1.69f,.02f)),1/HS);h=rz(h,.05f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,.03f,-.02f),v(.72f,.61f,.63f));hd=smin(hd,ell(hq,v(.40f,-.18f,.12f),v(.33f,.29f,.36f)),.18f);S f=mk(hd,SKIN,.55f,0);
  for(int i=0;i<3;i++){float a=i*2.1f;f.c=mixv(SKIN2,f.c,ss(.030f,.040f,len(v(hx-.42f-.055f*cosf(a),h.y-.36f-.055f*sinf(a),0))+(h.z>0?0:1)));}
  S mz=mk(ell(h,v(0,-.270f,.38f),v(.350f,.205f,.310f)),BELLY,.6f,0);blush(hq,.520f,-.210f,.115f,&f);eyes(h,hq,.335f,.060f,.172f,hex(0xf0a020),SKIN,&f);mouth(h,.150f,-.300f,.050f,0,&mz);{float n=len(v((hx-.050f)/.020f,(h.y+.185f)/.016f,0));if(h.z>.4f)mz.c=mixv(DEEP,mz.c,ss(.7f,1.1f,n));}o=un(f,mz,.03f);
  for(int i=0;i<5;i++){float a=1.32f+i*.40f,r=.585f,k=.20f-.022f*abs(i-1);V b=v(0,.03f+r*sinf(a),-.03f+r*cosf(a)),e=v(0,b.y+k*sinf(a+.35f),b.z+k*cosf(a+.35f));o=un(o,spike(h,b,e,.185f-.016f*abs(i-1),i),.035f);}
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  // ---- The pass of the bus
  float lx=mx(.0f,(1.16f-p.y)/.44f),side=.245f*(1-lx*.98f)+.004f;float cord=9;if(p.y>.70f&&p.y<1.20f&&p.z>0)cord=sqrtf(powf(mx(fabsf(ax-side)*.88f-.017f,0),2)+powf(mx(fabsf(cloth+.0f-.010f)-.006f,0),2))-.008f;S cs=mk(cord,CORD,.6f,0);o=un(o,cs,.004f);
  V k=rx(sub(p,v(.0f,.655f,.485f)),.10f);float cb=box_(k,v(.105f,.135f,.016f),.022f);S cd=mk(cb,CARD,.25f,0);if(k.z>0){if(k.y>.055f&&fabsf(k.x)<.2f)cd.c=SPIKE;else if(fabsf(k.x+.045f)<.034f&&fabsf(k.y+.02f)<.045f)cd.c=SKIN;else if(k.x>.005f&&k.x<.08f&&(fabsf(k.y-.005f)<.010f||fabsf(k.y+.035f)<.010f))cd.c=hex(0x9fb0c8);else if(fabsf(k.y+.098f)<.012f&&fabsf(k.x)<.075f)cd.c=CORD;}o=un(o,cd,.002f);o=un(o,mk(box_(sub(k,v(0,.150f,0)),v(.030f,.028f,.020f),.010f),hex(0xc7ccd6),.25f,1),.004f);
  return o;}
#include "rig.h"
