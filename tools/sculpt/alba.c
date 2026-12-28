// Alba, the harpy eagle: two crests, a black collar, wings with bars and a medal.
#include "cute.h"
#define BY .86f
#define BACK -.40f
static V HEAD_,DARK,DARK2,WHITE_,FOOT,FOOT2,BEAK_,CERE,RIB,GOLD;
void setup(){base();HEAD_=hex(0xc5ccda);DARK=hex(0x3d4354);DARK2=hex(0x59617a);WHITE_=hex(0xfbfaf5);FOOT=hex(0xffc62e);FOOT2=hex(0xd9930f);BEAK_=hex(0x4a4f60);CERE=hex(0x8d96ab);RIB=hex(0x7a5cff);GOLD=hex(0xffcb38);}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;
  float body=pear(p);o=mk(body,DARK,.55f,0);{float b=ell(p,v(0,.66f,.36f),v(.40f,.40f,.34f));if(p.z>0)o.c=mixv(o.c,WHITE_,ss(.012f,-.012f,b));}
  for(int i=-1;i<=1;i++){V k=rx(ry(sub(p,v(i*.10f,.40f,-.33f)),i*.26f),-.30f);S t=mk(box_(sub(k,v(0,i?0:.030f,-.18f)),v(.105f,.034f,.30f),.032f),sinf(k.z*26)>.1f?DARK:HEAD_,.6f,0);o=un(o,t,.02f);}
  {S l=leg(q,FOOT,FOOT2);if(q.y>.25f)l.c=WHITE_;l.d-=.016f*ss(.24f,.27f,q.y);o=un(o,l,.02f);}
  for(int i=-1;i<=1;i++){V a=v(.240f+i*.090f,.065f,.255f-.03f*i*i);o=un(o,mk(cone_(q,a,add(a,v(i*.012f,-.022f,.075f)),.048f,.020f,0),DARK,.3f,0),.012f);}
  {S a=arm(q,DARK2);float k=along(q);a.d=smin(a.d,ell(q,v(.88f,.875f,.02f),v(.200f,.135f,.195f)),.05f);if(fabsf(k-.36f)<.030f||fabsf(k-.50f)<.030f)a.c=HEAD_;if(k>.60f)a.c=DARK;DA=a.d;DC=9;o=un(o,a,.05f);}
  // ---- Head
  S trunk=o;const float HS=1.24f;V h=mul(sub(p0,v(0,1.69f,.02f)),1/HS);h=rz(h,-.05f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,.03f,-.02f),v(.71f,.61f,.62f));hd=smin(hd,ell(hq,v(.40f,-.18f,.12f),v(.33f,.29f,.36f)),.18f);S f=mk(hd,HEAD_,.55f,0);
  // the crest: feathers that stand up on both sides
  {float d=9,t0=0;static const float K[3][6]={{.13f,.50f,.24f,.80f,.165f,.110f},{.33f,.44f,.52f,.70f,.155f,.100f},{.49f,.32f,.72f,.49f,.130f,.080f}};o=f;for(int i=0;i<3;i++){float t;V s=v(hq.x,hq.y,hq.z*1.7f);d=cone_(s,v(K[i][0],K[i][1],-.12f*1.7f),v(K[i][2],K[i][3],-.24f*1.7f),K[i][4],K[i][5],&t)*.72f;t0=t;o=un(o,mk(d,mixv(HEAD_,DARK,ss(.42f,.52f,t0)),.55f,0),.035f);}}
  {S m=mk(smin(ell(h,v(0,-.12f,.32f),v(.56f,.38f,.41f)),ell(hq,v(.28f,.08f,.37f),v(.27f,.25f,.285f)),.08f),WHITE_,.6f,0);blush(hq,.480f,-.255f,.115f,&m);eyes(h,hq,.325f,.025f,.176f,hex(0xffb01f),HEAD_,&m);o=un(o,m,.016f);}
  // the beak: short, with a hook
  {V b=v(h.x*1.05f,h.y+.150f,h.z);float t,k1=cone_(b,v(0,.0f,.56f),v(0,-.020f,.74f),.135f,.112f,0),k2=cone_(b,v(0,-.020f,.74f),v(0,-.125f,.800f),.112f,.030f,&t),low=cone_(b,v(0,-.100f,.55f),v(0,-.115f,.70f),.090f,.050f,0);S k=mk(smin(k1,k2,.03f),BEAK_,.25f,0);k.c=mixv(CERE,BEAK_,ss(.690f,.705f,h.z-.10f*fabsf(b.y)));{float n=len(v((h.z-.655f)/.022f,(b.y-.035f)/.016f,0));if(hx>.05f)k.c=mixv(INK_,k.c,ss(.7f,1.1f,n));}
   S w=mk(low,mul(BEAK_,.85f),.3f,0);float ln=b.y+.078f;if(fabsf(ln)<.10f&&h.z>.50f&&h.z<.80f){REG=.5f;if(MODE&&ln<.01f&&ln>-.060f){float m=ss(.012f,.0f,fabsf(ln+.026f)-.022f);w.c=mixv(w.c,hex(0xff7d86),m);k.c=mixv(k.c,hex(0x7a1f33),m);}}
   k=un(w,k,.004f);o=un(o,k,.012f);}
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  // the medal
  {float lx=mx(.0f,(1.16f-p.y)/.42f),side=.245f*(1-lx*.98f)+.004f;float c=9;if(p.y>.76f&&p.y<1.20f&&p.z>0)c=sqrtf(powf(mx(fabsf(ax-side)*.88f-.030f,0),2)+powf(mx(fabsf(body-.014f)-.006f,0),2))-.008f;S r=mk(c,RIB,.6f,0);if(fabsf(ax-side)*.88f<.011f)r.c=WHITE_;o=un(o,r,.004f);
   V m=rx(sub(p,v(0,.715f,.478f)),.06f);V y=v(m.x,m.z,m.y);S g=mk(cyl(y,.118f,.020f,.014f),GOLD,.28f,.8f);float a=atan2f(m.x,m.y),R=len(v(m.x,m.y,0)),st=R*(1+.42f*cosf(5*a))-.062f;if(m.z>0){g.d-=.010f*ss(.008f,-.008f,st);g.c=mixv(hex(0xfff1b0),g.c,ss(-.006f,.006f,st));if(R>.098f)g.d-=.006f;}o=un(o,g,.004f);}
  return o;}
#include "rig.h"
