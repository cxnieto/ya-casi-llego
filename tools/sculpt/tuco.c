// Tuco, the toucan: carved feathers, headphones, a scarf, a messenger bag and a beak bigger than his patience.
#include "cute.h"
#define BY .86f
#define BACK -.38f
static V NAVY,NAVY2,WING,CREAM,CREAM2,FOOT,FOOT2,SCARF,SCARF2,RED,GOLD,RING,BEAK,BEAK2,BAG,BAG2,IRIS,STEEL,STRAP;
void setup(){base();NAVY=hex(0x353b66);NAVY2=hex(0x23284a);WING=hex(0x4a528a);CREAM=hex(0xfff4d8);CREAM2=hex(0xffe0a6);FOOT=hex(0x3f9bff);FOOT2=hex(0x2675d6);SCARF=hex(0x4a8bff);SCARF2=hex(0xeaf2ff);RED=hex(0xff4a5c);GOLD=hex(0xffd23c);RING=hex(0x3ecbf2);BEAK=hex(0xffb52e);BEAK2=hex(0xff7426);BAG=hex(0x25b89c);BAG2=hex(0x178a75);IRIS=hex(0x6b4a2a);STEEL=hex(0xd5dbe6);STRAP=hex(0x8a5530);}
static S feather(float d,float l,V c,V deep){(void)l;(void)deep;return mk(d,c,.55f,0);}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;
  // ---- Body
  float body=smin(ell(p,v(0,.76f,.0f),v(.50f,.50f,.43f)),ell(p,v(0,1.10f,-.02f),v(.385f,.27f,.33f)),.12f);float ba=atan2f(p.x,p.z)/6.2832f+.5f;
  o=feather(body,locks(ba,1.7f-p.y,13,.13f,5),NAVY,NAVY2);float bib=ell(p,v(0,.90f,.34f),v(.36f,.46f,.26f));S cb=feather(body-.018f,.7f*locks(ba,1.7f-p.y,17,.12f,8),CREAM,CREAM2);cb.d=mx(cb.d,bib-.02f);o=un(o,cb,.02f);
  // tail: three long feathers
  for(int i=-1;i<=1;i++){V k=rx(ry(sub(p,v(i*.09f,.40f,-.33f)),i*.24f),-.30f);float w=.125f-.10f*powf(mx(-k.z-.16f,0)/.32f,2);float d=box_(sub(k,v(0,i?0:.035f,-.20f)),v(mx(w,.02f),.030f,.36f),.028f);float mid=ss(.010f,.004f,fabsf(k.x));S t=mk(d-.004f*mid,mixv(i?NAVY:WING,NAVY2,.5f*mid),.6f,0);if(k.z<-.44f)t.c=RED;o=un(o,t,.02f);}
  {S l=leg(q,FOOT,FOOT2);if(q.y>.27f)l.c=NAVY;l.d+=.010f*ss(.30f,.24f,q.y);o=un(o,l,.03f);}
  // ---- Wings, round like arms
  {S a=arm(q,NAVY);float k=along(q);a.d=smin(a.d,ell(q,v(.88f,.875f,.02f),v(.190f,.130f,.190f)),.05f);a.c=mixv(a.c,RING,ss(.52f,.54f,k));DA=a.d;DC=9;o=un(o,a,.05f);}
  // ---- Head
  S trunk=o;const float HS=1.22f;V h=mul(sub(p0,v(0,1.70f,.0f)),1/HS);h=rz(h,-.04f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,.03f,-.02f),v(.70f,.63f,.63f));hd=smin(hd,ell(hq,v(.36f,-.20f,.14f),v(.33f,.28f,.36f)),.18f);
  float ha=atan2f(h.x,h.z)/6.2832f+.5f,hv=atan2f(sqrtf(h.x*h.x+h.z*h.z),h.y);o=feather(hd,locks(ha,hv*.72f+.10f,17,.19f,5),NAVY,NAVY2);
  float fm=smin(ell(h,v(0,-.12f,.32f),v(.58f,.38f,.42f)),ell(hq,v(.28f,.10f,.38f),v(.28f,.27f,.29f)),.08f);S fc=mk(fm,mixv(CREAM,CREAM2,.35f*ss(.2f,.55f,len(v(h.x,h.y,0)))),.75f,0);V ep=sub(hq,v(.350f,.030f,.55f));float pt=len(v(ep.x/.225f,ep.y/.235f,0));fc.d+=-.012f*ss(1.04f,.96f,pt);fc.c=mixv(fc.c,RING,ss(1.04f,.98f,pt));blush(hq,.470f,-.235f,.120f,&fc);eyes(h,hq,.350f,.030f,.165f,hex(0x8a5a34),RING,&fc);o=un(o,fc,.016f);
  // beak
  {static const float B[6][4]={{.0f,.42f,.225f},{.020f,.60f,.215f},{.010f,.76f,.190f},{-.030f,.89f,.155f},{-.075f,.97f,.115f},{-.110f,1.00f,.085f}};V b=v(h.x*1.06f,h.y+.135f,h.z);float d=9,at=0;for(int i=0;i<5;i++){float t,k=cone_(b,v(0,B[i][0],B[i][1]),v(0,B[i+1][0],B[i+1][1]),B[i][2],B[i+1][2],&t);if(k<d)at=i+t;d=smin(d,k,.02f);}
   float low=9;{float k1=cone_(b,v(0,-.100f,.46f),v(0,-.105f,.68f),.160f,.125f,0),k2=cone_(b,v(0,-.105f,.68f),v(0,-.120f,.84f),.125f,.075f,0);low=smin(k1,k2,.02f);}
   S bk=mk(d*.94f,mixv(BEAK,BEAK2,ss(1.6f,3.6f,at)),.28f,0);bk.c=mixv(bk.c,hex(0xffe07a),.8f*ss(.075f,.02f,hx)*ss(.12f,.20f,b.y)*ss(3.2f,2.2f,at));bk.c=mixv(bk.c,INK_,ss(3.35f,3.45f,at));for(int i=0;i<3;i++)bk.c=mixv(bk.c,mul(BEAK2,.75f),.8f*ss(.020f,.010f,fabsf(h.z-.66f-i*.07f+.35f*fabsf(b.y-.02f)))*ss(.10f,.0f,fabsf(b.y-.03f)-.03f));
   S lo_=mk(low*.94f,BEAK2,.3f,0);bk=un(lo_,bk,.004f);float ln=b.y+.080f+.10f*mx(h.z-.72f,0)-.05f*ss(.62f,.45f,h.z);if(fabsf(ln)<.16f&&h.z>.42f&&h.z<.98f){REG=.5f;float w=MODE?.060f*ss(.46f,.75f,h.z)*ss(.97f,.84f,h.z)+.008f:.0085f;float m=ss(w+.006f,w-.004f,fabsf(ln+(MODE?w*.75f:0)));V mc=INK_;if(MODE)mc=mixv(hex(0x6e1a2c),hex(0xff7d86),ss(.0f,-.02f,ln+w*1.25f));bk.c=mixv(bk.c,mc,m);if(!MODE)bk.d+=.006f*m;}
   {float n=len(v((h.z-.60f)/.024f,(b.y-.115f)/.016f,0));if(hx>.12f)bk.c=mixv(INK_,bk.c,ss(.7f,1.1f,n));}o=un(o,bk,.010f);}
  // crest of three feathers
  for(int i=-1;i<=1;i++){V a=v(i*.10f,.58f,-.06f),b=v(i*.17f,.74f-.04f*abs(i),-.10f),c=v(i*.27f,.82f-.07f*abs(i),-.18f);o=un(o,mk(smin(cone_(h,a,b,.105f,.085f,0),cone_(h,b,c,.085f,.050f,0),.03f),i?NAVY:WING,.6f,0),.05f);}
  // headphones
  {float r=sqrtf(h.x*h.x*.98f+(h.y-.05f)*(h.y-.05f)*1.13f),z=h.z+.03f;float bd=sqrtf(powf(mx(fabsf(r-.735f)-.022f,0),2)+powf(mx(fabsf(z)-.060f,0),2))-.022f;if(h.y<.05f)bd=mx(bd,.05f-h.y);S b=mk(bd,RED,.32f,0);if(fabsf(z)<.022f)b.c=mul(RED,.80f);b=un(b,mk(sqrtf(powf(mx(fabsf(r-.700f)-.012f,0),2)+powf(mx(fabsf(z)-.05f,0),2))-.022f+(h.y<.35f?.1f:0),INK_,.8f,0),.004f);o=un(o,b,0);
   V e=sub(hq,v(.735f,-.02f,-.03f));V c=v(e.y,e.x,e.z);S cup=mk(cyl(sub(c,v(0,.045f,0)),.205f,.055f,.045f),RED,.3f,0);cup=un(cup,mk(tor(sub(c,v(0,-.035f,0)),.150f,.058f),INK_,.75f,0),.004f);cup=un(cup,mk(cyl(sub(c,v(0,.095f,0)),.125f,.022f,.015f),GOLD,.28f,0),.003f);cup=un(cup,mk(tor(sub(c,v(0,.100f,0)),.135f,.012f),STEEL,.2f,1),.002f);o=un(o,cup,0);}
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  // ---- Scarf: a knitted ring and two ends
  {V n=sub(p,v(0,1.185f,.015f));n=rx(n,.10f);float an=atan2f(n.x,n.z);float rib=sinf(an*34+n.y*46);float d=tor(v(n.x*.94f,n.y*.92f,n.z),.385f,.118f)-.006f*rib+.010f*sinf(an*5);S s=mk(d,mixv(mul(SCARF,.86f),SCARF,ss(-.6f,.6f,rib)),.92f,0);o=un(o,s,.006f);
   static const float K[2][4]={{.20f,.90f,.470f,.16f},{.36f,.93f,.400f,.34f}};for(int i=0;i<2;i++){V k=rz(ry(rx(sub(p,v(K[i][0],K[i][1],K[i][2])),.10f),.45f+.2f*i),K[i][3]);float L=.25f-.05f*i;float rb=sinf(k.x*150);float d2=box_(k,v(.105f,L,.036f),.030f)-.004f*rb;S e=mk(d2,mixv(mul(SCARF,.86f),SCARF,ss(-.5f,.5f,rb)),.92f,0);float y=k.y+L;if((y>.05f&&y<.085f)||(y>.115f&&y<.15f))e.c=SCARF2;for(int j=-2;j<=2;j++){V f=sub(k,v(j*.042f,-L-.035f,0));e=un(e,mk(cone_(f,v(0,.04f,0),v(.004f*j,-.035f,.004f),.017f,.020f,0),SCARF2,.9f,0),.004f);}o=un(o,e,.006f);}
   V kn=sub(p,v(.255f,1.115f,.385f));o=un(o,mk(ell(kn,v(0,0,0),v(.105f,.095f,.085f))-.005f*sinf(kn.x*70+kn.y*40),SCARF,.92f,0),.01f);}
  // ---- Messenger bag on the hip, with its strap across the chest
  {float pl=(p.x*.80f+(p.y-.80f)*.60f);float off=fabsf(pl+.0f);float d=sqrtf(powf(mx(off-.040f,0),2)+powf(mx(fabsf(body-.012f)-.010f,0),2))-.010f;if(p.y>1.12f||p.y<.52f)d=mx(d,mx(p.y-1.12f,.52f-p.y));S s=mk(d,STRAP,.6f,0);if(fabsf(off-.036f)<.0045f&&fabsf(sinf(p.y*150))>.4f){s.d+=.003f;s.c=hex(0xc79a62);}o=un(o,s,.004f);
   V b=ry(sub(p,v(.445f,.50f,.18f)),1.0f);float gr=.002f*noise(v(b.x*55,b.y*55,b.z*55));S g=mk(box_(b,v(.185f,.135f,.075f),.045f)+gr,BAG2,.65f,0);V f=sub(b,v(0,.035f,.022f));S fl=mk(smax(box_(f,v(.195f,.115f,.075f),.045f),-.055f-.05f*cosf(cl(f.x/.19f,-1,1)*1.57f)-f.y+.02f,.015f)+gr,BAG,.6f,0);g=un(g,fl,.006f);V bu=sub(b,v(0,-.055f,.100f));g=un(g,mk(mx(box_(bu,v(.036f,.030f,.012f),.009f),-box_(bu,v(.018f,.013f,.05f),.005f)),GOLD,.25f,1),.002f);o=un(o,g,.006f);}
  return o;}
#include "rig.h"
