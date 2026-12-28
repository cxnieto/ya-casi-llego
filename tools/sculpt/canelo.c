// Canelo, the dog: floppy ears, a teal shirt and the red bandana that he never takes off.
#include "cute.h"
#define BY .86f
#define BACK -.40f
static V FUR,BROWN,BROWN2,SHIRT,SHIRT2,PANT,RED,PADS;
void setup(){base();FUR=hex(0xfff3e0);BROWN=hex(0xa8623a);BROWN2=hex(0x8a4a2a);SHIRT=hex(0x1fb9a8);SHIRT2=hex(0xf6fffb);PANT=hex(0xc98a3c);RED=hex(0xf0414f);PADS=hex(0xf29a9a);}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;
  o=mk(pear(p),FUR,.55f,0);
  {static const float C[4][4]={{0.000f,0.500f,-0.340f,0.125f},{0.030f,0.580f,-0.520f,0.110f},{0.080f,0.720f,-0.600f,0.095f},{0.120f,0.860f,-0.560f,0.070f}};float d=9,at=0;for(int i=0;i<3;i++){float t,k=cone_(p,v(C[i][0],C[i][1],C[i][2]),v(C[i+1][0],C[i+1][1],C[i+1][2]),C[i][3],C[i+1][3],&t);if(k<d)at=i+t;d=smin(d,k,.03f);}o=un(o,mk(d,at>1.9f?BROWN:FUR,.55f,0),.03f);}
  {S l=leg(q,FUR,BROWN);if(pads(q)<0)l.c=PADS;o=un(o,l,.02f);}
  {float s=shorts(p,q,.240f);S t=mk(s,PANT,.8f,0);if(p.y<.280f)t.c=mul(PANT,1.18f);if(fabsf(p.y-.285f)<.005f)t.d+=.004f;o=un(o,t,.01f);}
  {S a=arm(q,FUR);float s=sleeve(q,.32f);DA=mn(a.d,s);DC=9;o=un(o,a,.05f);
  float c=pear(p)-.026f;c=smax(c,.480f-p.y,.02f);S t=mk(smin(c,s,.05f),SHIRT,.8f,0);if((p.y<.515f&&s>.02f)||(along(q)>.275f&&s<.03f))t.c=SHIRT2;if(fabsf(p.y-.74f)<.065f&&s>.0f)t.c=SHIRT2;o=un(o,t,.008f);}
  // bandana: a ring, a triangle on the chest and two dots
  {V n=rx(sub(p,v(0,1.165f,.02f)),.14f);S b=mk(tor(n,.350f,.085f),RED,.75f,0);float w=mx(0,(p.y-.80f)/.32f)*.29f;float d=mx(mx(ax-w,p.y-1.14f)*.72f,fabsf(pear(p)-.050f)-.016f);if(p.z<0||p.y<.79f)d=9;b=un(b,mk(d-.012f,RED,.75f,0),.03f);
   for(int i=0;i<5;i++){static const float D[5][2]={{0,.90f},{-.085f,.985f},{.085f,.985f},{-.17f,1.075f},{.17f,1.075f}};if(p.z>0)b.c=mixv(v(1,1,1),b.c,ss(.020f,.027f,len(v(p.x-D[i][0],p.y-D[i][1],0))));}if(p.z>0)b.c=mixv(v(1,1,1),b.c,ss(.020f,.027f,len(v(p.x,p.y-1.055f,0))));o=un(o,b,.006f);}
  // ---- Head
  S trunk=o;const float HS=1.24f;V h=mul(sub(p0,v(0,1.69f,.02f)),1/HS);h=rz(h,-.06f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,.03f,-.02f),v(.71f,.61f,.62f));hd=smin(hd,ell(hq,v(.40f,-.18f,.12f),v(.33f,.29f,.36f)),.18f);S f=mk(hd,FUR,.55f,0);
  // the patch over one eye, and the ears that hang
  {float k=ell(h,v(.36f,.09f,.42f),v(.30f,.32f,.36f));f.c=mixv(f.c,BROWN,ss(.012f,-.012f,k));}
  blush(hq,.515f,-.225f,.115f,&f);eyes(h,hq,.320f,.040f,.176f,hex(0x7a4a26),h.x>0?BROWN:FUR,&f);
  {V a=v(.52f,.44f,-.04f),b=v(.76f,.22f,.0f),c=v(.80f,-.16f,.06f);V w=v(1,1,.72f);float t,d=smin(cone_(v(hq.x,hq.y,hq.z*w.z),v(a.x,a.y,a.z*w.z),v(b.x,b.y,0),.125f,.150f,0),cone_(v(hq.x,hq.y,hq.z*w.z),v(b.x,b.y,0),v(c.x,c.y,c.z*w.z),.150f,.165f,&t),.06f);o=un(f,mk(d,mixv(BROWN,BROWN2,ss(.4f,1,t)*.5f),.6f,0),.025f);}
  {S m=mk(smin(ell(hq,v(.105f,-.250f,.50f),v(.180f,.150f,.180f)),ell(h,v(0,-.33f,.42f),v(.20f,.14f,.20f)),.06f),FUR,.6f,0);mouth(h,.120f,-.258f,0,1,&m);if(hx>.12f&&hx<.23f&&h.z>.5f&&!MODE)for(int i=0;i<3;i++)m.c=mixv(BROWN,m.c,ss(.007f,.013f,len(v(hx-.165f-.03f*(i==1),h.y+.225f+.035f*i,0))));o=un(o,m,.03f);}
  o=un(o,mk(ell(h,v(0,-.165f,.668f),v(.092f,.062f,.052f)),INK_,.14f,0),.010f);
  for(int i=-1;i<=1;i++){V a=v(i*.07f,.58f,.06f),b=v(i*.15f,.71f-.03f*abs(i),.10f);o=un(o,mk(cone_(h,a,b,.090f,.052f,0),FUR,.6f,0),.05f);}
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  return o;}
#include "rig.h"
