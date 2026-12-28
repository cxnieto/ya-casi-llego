// Mora, the cat: a hoodie, a bell and one white glove that is not a glove.
#include "cute.h"
#define BY .86f
#define BACK -.40f
static V FUR,FUR2,MILK,ROSE,HOOD,HOOD2,GOLD,SKIRT;
void setup(){base();FUR=hex(0x9fabc6);FUR2=hex(0x7684a6);MILK=hex(0xfff7ec);ROSE=hex(0xff9fb0);HOOD=hex(0xff6f9f);HOOD2=hex(0xff93b8);GOLD=hex(0xffcf3a);SKIRT=hex(0x5b4b9a);}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;
  o=mk(pear(p),FUR,.55f,0);
  {static const float C[6][4]={{0.000f,0.460f,-0.300f,0.150f},{0.050f,0.360f,-0.520f,0.130f},{0.220f,0.340f,-0.680f,0.120f},{0.420f,0.460f,-0.720f,0.115f},{0.520f,0.660f,-0.680f,0.112f},{0.460f,0.840f,-0.620f,0.105f}};float d=9,at=0;for(int i=0;i<5;i++){float t,k=cone_(p,v(C[i][0],C[i][1],C[i][2]),v(C[i+1][0],C[i+1][1],C[i+1][2]),C[i][3],C[i+1][3],&t);if(k<d)at=i+t;d=smin(d,k,.03f);}o=un(o,mk(d,mixv(at>4.1f?MILK:FUR,FUR2,at>4.1f?0:.9f*ss(.35f,.50f,sinf(at*4.2f))),.55f,0),.03f);}
  {S l=leg(q,FUR,FUR2);if(q.y<.150f)l.c=mixv(MILK,FUR2,q.y>.045f&&q.z>.20f&&l.c.x<.6f?.8f:0);if(pads(q)<0)l.c=ROSE;o=un(o,l,.02f);}
  {float s=shorts(p,q,.245f);S t=mk(s,SKIRT,.8f,0);if(p.y<.285f)t.c=mul(SKIRT,1.25f);o=un(o,t,.01f);}
  {S a=arm(q,FUR);if(along(q)>.50f)a.c=MILK;float s=sleeve(q,.44f);DA=mn(a.d,s);DC=9;o=un(o,a,.05f);
  float c=pear(p)-.034f;c=smax(c,.470f-p.y,.03f);S t=mk(smin(c,s,.06f),HOOD,.8f,0);if(p.y<.535f&&ax<.6f&&s>.02f)t.c=HOOD2;if(along(q)>.375f&&s<.03f)t.c=HOOD2;
  float pk=len(v(mx(ax-.13f,0)/.12f,mx(fabsf(p.y-.665f)-.055f,0)/.075f,0))-1;if(p.z>0&&pk<.18f){t.d-=.022f*ss(.10f,-.05f,pk);t.c=mixv(t.c,HOOD2,ss(.04f,-.02f,pk));}o=un(o,t,.008f);}
  o=un(o,mk(tor(rx(sub(p,v(0,1.175f,.02f)),.16f),.345f,.095f),HOOD2,.8f,0),.05f);o=un(o,mk(smin(ell(p,v(0,1.02f,-.42f),v(.27f,.20f,.13f)),ell(p,v(0,.88f,-.42f),v(.13f,.14f,.10f)),.08f),HOOD,.8f,0),.05f);
  // ---- Head
  S trunk=o;const float HS=1.24f;V h=mul(sub(p0,v(0,1.69f,.02f)),1/HS);h=rz(h,.05f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,.03f,-.02f),v(.71f,.61f,.62f));hd=smin(hd,ell(hq,v(.40f,-.18f,.12f),v(.33f,.29f,.36f)),.18f);S f=mk(hd,FUR,.55f,0);
  // ears
  {V a=v(.36f,.38f,-.02f),b=v(.50f,.73f,-.03f);float e=cone_(v(hq.x,hq.y,hq.z*1.35f),v(a.x,a.y,a.z*1.35f),v(b.x,b.y,b.z*1.35f),.250f,.080f,0)*.8f;S s=mk(e,FUR,.55f,0);V u=sub(hq,v(.425f,.545f,.10f));u=rz(u,-.32f);if(h.z>.0f){float k=mx(fabsf(u.x)/(.150f*mx(.05f,1-(u.y+.13f)/.30f)),0);float in=ss(1.1f,.8f,k)*ss(-.16f,-.12f,u.y)*ss(.17f,.13f,u.y);s.c=mixv(s.c,ROSE,in);s.d+=.018f*in;}o=un(f,s,.05f);}
  // stripes on the forehead, white muzzle
  for(int i=-1;i<=1;i++){float st=len(v((h.x-i*.135f)/.034f,(h.y-.47f+.05f*i*i)/.105f,0));if(h.z>.0f)o.c=mixv(o.c,FUR2,ss(1.1f,.9f,st));}
  {S m=mk(smin(ell(hq,v(.115f,-.245f,.47f),v(.185f,.150f,.165f)),ell(h,v(0,-.33f,.40f),v(.20f,.13f,.19f)),.06f),MILK,.6f,0);blush(hq,.500f,-.225f,.115f,&o);eyes(h,hq,.320f,.030f,.176f,hex(0x35b98c),FUR,&o);
   mouth(h,.110f,-.248f,0,1,&m);o=un(o,m,.03f);for(int i=0;i<2;i++){float l=fabsf(h.y+.250f+.070f*i+.10f*(hx-.42f)*(i?1:-1));if(h.z>.1f&&hx>.40f&&hx<.60f)o.c=mixv(INK_,o.c,mx(ss(.004f,.010f,l),.25f));}}
  o=un(o,mk(ell(h,v(0,-.175f,.628f),v(.058f,.040f,.036f)),hex(0xff7d93),.2f,0),.010f);
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  {V b=sub(p,v(0,1.045f,.455f));S s=mk(ell(b,v(0,0,0),v(.075f,.085f,.075f)),GOLD,.25f,1);if(fabsf(b.y+.012f)<.010f)s.d+=.008f;if(b.z>.03f&&len(v(b.x,b.y+.045f,0))<.016f)s.c=INK_;o=un(o,s,.004f);}
  return o;}
#include "rig.h"
