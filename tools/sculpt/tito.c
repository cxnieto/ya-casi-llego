// Tito, the mole: he digs the tunnels of the metro, with helmet, lamp and vest.
#include "cute.h"
#define BY .86f
#define BACK -.40f
static V FUR,FUR2,PINK2,PINK3,HAT,HAT2,VEST,SILVER,PANT,TOOTH;
void setup(){base();FUR=hex(0x7a6272);FUR2=hex(0x66505f);PINK2=hex(0xffa9a6);PINK3=hex(0xf58688);HAT=hex(0xffb81f);HAT2=hex(0xe8930c);VEST=hex(0xb9e02c);SILVER=hex(0xe9eef2);PANT=hex(0x3f5f96);TOOTH=hex(0xfffdf4);}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;
  o=mk(pear(p),FUR,.62f,0);o=un(o,mk(cone_(p,v(0,.36f,-.36f),v(0,.42f,-.56f),.085f,.055f,0),PINK2,.5f,0),.03f);
  {S l=leg(q,PINK2,PINK3);o=un(o,l,.02f);}
  {float s=shorts(p,q,.230f);S t=mk(s,PANT,.85f,0);if(p.y<.275f)t.c=mul(PANT,1.22f);o=un(o,t,.01f);}
  // big digging hands
  {S a=arm(q,FUR);float k=along(q);S m=mk(ell(q,v(.955f,.840f,.05f),v(.185f,.170f,.150f)),PINK2,.5f,0);for(int i=-1;i<=1;i++){V b=add(v(1.075f,.800f,.05f),v(-.030f*i*i-.01f*i,.0f+.085f*i,.02f));m=un(m,mk(cone_(q,b,add(b,v(.055f,-.012f+.03f*i,.01f)),.054f,.034f,0),TOOTH,.35f,0),.012f);}(void)k;a=un(a,m,.02f);DA=a.d;DC=9;o=un(o,a,.05f);}
  // vest
  {float c=pear(p)-.036f;float hole=len(v((ax-.480f),(p.y-1.06f)*.80f,p.z*.9f))-.250f,neck=ell(p,v(0,1.24f,.22f),v(.20f,.36f,.38f)),open=p.z>0?.014f+.03f*mx(0,p.y-.9f)-ax:-1;float cut=mx(mx(mx(-hole,-neck),.505f-p.y),open);S t=mk(smax(c,cut,.02f),VEST,.75f,0);if(fabsf(p.y-.70f)<.050f||(fabsf(ax-.235f)<.040f&&p.y>.75f))t.c=SILVER,t.r=.3f;if(cut>-.018f)t.c=mul(VEST,.80f);o=un(o,t,.006f);}
  // ---- Head
  S trunk=o;const float HS=1.24f;V h=mul(sub(p0,v(0,1.69f,.02f)),1/HS);h=rz(h,.04f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,.03f,-.02f),v(.71f,.61f,.62f));hd=smin(hd,ell(hq,v(.40f,-.18f,.12f),v(.33f,.29f,.36f)),.18f);S f=mk(hd,FUR,.55f,0);
  f.r=.62f;blush(hq,.525f,-.215f,.115f,&f);
  {S m=mk(ell(h,v(0,-.250f,.42f),v(.335f,.215f,.300f)),PINK2,.55f,0);m.c=mixv(hex(0xf6ddcf),PINK2,.15f);eyes(h,hq,.330f,.050f,.170f,hex(0x5a7fd0),FUR,&f);mouth(h,.125f,-.330f,.035f,0,&m);o=un(f,m,.03f);
   if(!MODE){V t=sub(h,v(0,-.372f,.688f));S k=mk(box_(t,v(.044f,.036f,.018f),.014f),TOOTH,.25f,0);if(fabsf(h.x)<.004f)k.c=hex(0xcabfae);o=un(o,k,.002f);}
   o=un(o,mk(ell(h,v(0,-.185f,.735f),v(.125f,.095f,.090f)),PINK3,.28f,0),.02f);}
  o=un(o,mk(ell(hq,v(.665f,.10f,-.06f),v(.105f,.125f,.075f)),FUR2,.6f,0),.03f);
  // helmet with its lamp
  {V k=rx(sub(h,v(0,.325f,-.03f)),-.10f);float dome=ell(k,v(0,0,0),v(.640f,.430f,.600f));dome=smax(dome,-k.y,.02f);S c=mk(dome,HAT,.28f,0);float rd=fabsf(k.x);if(rd<.075f)c.d-=.020f*ss(.075f,.055f,rd);
   float a=len(v(k.x/.725f,(k.z-.05f)/.700f,0));float br=mx((a-1)*.68f,fabsf(k.y-.005f)-.018f);c=un(c,mk(br-.014f,HAT2,.3f,0),.02f);V l=sub(k,v(0,.185f,.560f));V r=v(l.x,l.z,l.y);c=un(c,mk(cyl(r,.120f,.060f,.02f),hex(0x4a4f5c),.35f,.6f),.01f);c=un(c,mk(ell(l,v(0,0,.050f),v(.088f,.088f,.040f)),hex(0xfffbd0),.10f,0),.003f);o=un(o,c,.004f);}
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  return o;}
#include "rig.h"
