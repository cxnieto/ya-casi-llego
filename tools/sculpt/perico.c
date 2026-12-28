#include "cute.h"
#define BY .86f
#define BACK -.42f
static V FUR,FUR2,DARK,CREAM,CREAM2,CLAW,SHIRT,TIE,TIE2,PACK,PACK2,STRAP,BRASS,PANT,PANT2,IRIS,CUP,SLEEVE,LID,ROLL,ROLL2;
void setup(){base();FUR=hex(0xd9955a);FUR2=hex(0xa8652f);DARK=hex(0x8f5a33);CREAM=hex(0xffe9c6);CREAM2=hex(0xf6cf9a);CLAW=hex(0x5b3a2a);SHIRT=hex(0xfbf8f1);TIE=hex(0xea3f4d);TIE2=hex(0xb8283a);PACK=hex(0x8459e8);PACK2=hex(0x6a43cc);STRAP=hex(0x8a5530);BRASS=hex(0xd9a441);PANT=hex(0x4668b4);PANT2=hex(0x5b7fcb);IRIS=hex(0x8a4f22);CUP=hex(0xf3efe6);SLEEVE=hex(0xb07a48);LID=hex(0xc92f3c);ROLL=hex(0x2f8f86);ROLL2=hex(0xe0b45a);}
S map(V p0){V p=v(p0.x,p0.y/BY,p0.z);
  float ax=fabsf(p.x);V q=v(ax,p.y,p.z);S o;float t;
  // ---- Legs and trousers
  float pant=smin(ell(p,v(0,.50f,-.01f),v(.47f,.30f,.41f)),cone_(q,v(.23f,.44f,.01f),v(.27f,.23f,.05f),.245f,.225f,0),.10f);
  float fold=.006f*sinf(p.y*46+3*noise(v(p.x*4,p.y*3,p.z*4))*2.2f)*ss(.55f,.25f,p.y)+.010f*noise(v(p.x*9,p.y*9,p.z*9));
  pant=mx(pant+fold*.6f,.225f-p.y);o=mk(pant,mixv(PANT,PANT2,.35f+.3f*noise(v(p.x*60,p.y*60,p.z*60))),.92f,0);
  V lq=sub(q,v(.235f,.235f,.01f));o=un(o,mk(tor(lq,.200f,.040f)+.006f*sinf(atan2f(lq.z,lq.x)*9),PANT2,.92f,0),.012f);
  {S l=leg(q,FUR,FUR2);if(pads(q)<0)l.c=PINK;o=un(o,l,.006f);}
  // ---- Shirt
  float sh0=smin(ell(p,v(0,.86f,.0f),v(.51f,.50f,.435f)),ell(p,v(0,1.14f,-.02f),v(.40f,.25f,.33f)),.12f);
  sh0=smin(sh0,ell(p,v(0,.76f,.10f),v(.44f,.36f,.40f)),.10f);
  float drape=.005f*sinf(p.x*21+4*p.y+2.5f*noise(v(p.x*3,p.y*4,p.z*3)))*ss(1.0f,.55f,p.y)+.006f*sinf(p.y*30+p.x*9*(p.x>0?1:-1)+3*noise(v(p.x*3,p.y*3,p.z*3)))*ss(.18f,.42f,ax)*ss(.35f,.6f,p.y);
  float hem=.455f+.05f*cosf(ax*6)*0+.03f*sinf(p.x*9);float body=sh0+drape;body=smax(body,hem-p.y,.03f);
  float plack=ss(.052f,.044f,ax)*(p.z>0);body-=.010f*plack;S s=mk(body,SHIRT,.82f,0);
  float st=mn(fabsf(ax-.036f)+(p.z>0?0:1),fabsf(p.y-hem-.045f));if(st<.0045f&&fabsf(sinf((p.y*1.0f+p.x*(fabsf(p.y-hem-.045f)<.006f?1.f:0.f))*150))>.45f){s.d+=.004f;s.c=mul(SHIRT,.72f);}
  o=un(o,s,.012f);
  // ---- Arms: one hangs, one holds the coffee. Short sleeves with their hem
  int R=p.x>0;V A=SH,H=R?v(.66f,.86f,.40f):HA;S am=mk(cone_(q,A,H,.150f,R?.135f:.142f,0),FUR,.55f,0);
  V sd=sub(H,A);float sl=len(sd);sd=mul(sd,1/sl);float sw=dot(sub(q,A),sd),slv=cone_(q,A,add(A,mul(sd,sl*.60f)),.196f,.196f,0);slv=smax(slv,sw-sl*.52f,.02f);DA=mn(am.d,slv);o=un(o,am,.012f);o=un(o,mk(slv,SHIRT,.82f,0),.05f);
  {V cc=sub(q,add(A,mul(sd,sl*.50f)));float cw=dot(cc,sd),cr=len(sub(cc,mul(sd,cw))),cuff=sqrtf(powf(mx(fabsf(cr-.188f)-.012f,0),2)+powf(mx(fabsf(cw)-.034f,0),2))-.018f;o=un(o,mk(cuff,mul(SHIRT,.93f),.82f,0),.008f);}
  // ---- Head: big, round and soft. It is a shape of its own so that it can be larger than the body asks for
  S trunk=o;const float HS=1.27f;V h=mul(sub(p0,v(0,1.735f,.04f)),1/HS);h=rz(h,-.05f);h=rx(h,.03f);float hx=fabsf(h.x);V hq=v(hx,h.y,h.z);
  float hd=ell(h,v(0,.04f,-.02f),v(.77f,.64f,.65f));hd=smin(hd,ell(hq,v(.44f,-.20f,.14f),v(.35f,.29f,.36f)),.20f);
  float ear=ell(hq,v(.755f,.10f,-.08f),v(.125f,.150f,.09f));hd=smin(hd,ear,.05f);
  o=mk(hd,FUR,.60f,0);{float ie=len(v((hx-.79f)/.075f,(h.y-.10f)/.095f,0));if(h.z>-.10f)o.c=mixv(o.c,PINK,.55f*ss(1.0f,.6f,ie)*ss(.03f,.0f,ear));}
  float face=smin(ell(h,v(0,-.05f,.30f),v(.60f,.42f,.42f)),ell(hq,v(.24f,.13f,.36f),v(.26f,.21f,.285f)),.06f);face=smin(face,ell(h,v(0,-.19f,.50f),v(.26f,.18f,.215f)),.12f);
  V ep=rz(sub(hq,v(.345f,-.045f,0)),.50f);float pm=ss(.05f,-.05f,len(v(ep.x/.275f,ep.y/.215f,0))-1)*(h.z>.1f);S fc=mk(face,mixv(CREAM,DARK,pm),.62f,0);
  blush(hq,.500f,-.285f,.110f,&fc);mouth(h,.105f,-.262f,0,1,&fc);if(h.z>.4f&&hx<.03f&&h.y<-.16f&&h.y>-.264f&&!MODE)fc.c=mixv(INK_,fc.c,ss(.006f,.012f,hx));eyes(h,hq,.305f,-.020f,.168f,hex(0xb5662a),DARK,&fc);o=un(o,fc,.014f);
  o=un(o,mk(ell(h,v(0,-.165f,.705f),v(.082f,.054f,.050f)),INK_,.14f,0),.008f);
  static const float T[4][5]={{.0f,.02f,.22f,.10f,.150f},{-.18f,.0f,.16f,-.12f,.125f},{.18f,-.02f,.15f,.18f,.115f},{.02f,-.17f,.15f,.04f,.12f}};
  for(int i=0;i<4;i++){V a=v(T[i][0],.52f-.5f*T[i][0]*T[i][0],T[i][1]),b=add(a,v(T[i][3]*.25f,T[i][2]*.62f,-.01f)),c=add(b,v(T[i][3]*.85f,T[i][2]*.42f,-.03f));float r=T[i][4];o=un(o,mk(smin(cone_(h,a,b,r,r*.80f,0),cone_(h,b,c,r*.80f,r*.46f,0),.05f),FUR,.60f,0),.06f);}
  o.d*=HS;DH=o.d;DT=trunk.d;o=un(trunk,o,.02f);
  // ---- Collar and tie
  V cq=sub(q,v(.0f,1.155f,.0f));V fp=rz(ry(rx(sub(q,v(.135f,1.115f,.375f)),-.62f),.50f),.62f);float col=box_(v(fp.x+.25f*fp.y*fp.x,fp.y,fp.z-.9f*fp.x*fp.x),v(.125f,.075f,.020f),.018f);S cs=mk(col,mul(SHIRT,1.02f),.8f,0);float cst=fabsf(box_(fp,v(.105f,.056f,.1f),.01f));if(cst<.0045f&&fabsf(sinf((fp.x+fp.y)*150))>.4f){cs.d+=.004f;cs.c=mul(SHIRT,.72f);}o=un(o,cs,.006f);
  float neck=tor(v(cq.x,cq.y*.8f,cq.z*1.12f),.335f,.045f);o=un(o,mk(neck,SHIRT,.82f,0),.03f);
  float tx=p.x-.02f-.05f*(1.06f-p.y),wid=.046f+.062f*ss(1.02f,.60f,p.y);float tip=.535f+fabsf(tx)*.80f;float lay=sh0-.036f-.010f*sinf(p.y*15+1)*ss(1,.7f,p.y)+.5f*tx*tx;float tie=smax(fabsf(lay)-.017f,mx(fabsf(tx)-wid,mx(tip-p.y,p.y-1.06f)),.016f);if(p.z<.1f)tie=mx(tie,.1f-p.z);float str=sinf((tx+p.y)*56);S ts=mk(tie-.0022f*(str>.25f),mixv(TIE,TIE2,ss(.15f,.35f,str)),.5f,0);float te=mx(fabsf(tx)-wid,tip-p.y);if(fabsf(te+.013f)<.0035f&&lay>0)ts.d+=.004f;o=un(o,ts,.003f);
  V kp=rx(sub(p,v(.012f,1.065f,.425f)),-.30f);float kw=.078f+.35f*kp.y;float kn=box_(v(kp.x/(kw/.078f),kp.y,kp.z+.8f*kp.x*kp.x),v(.082f,.070f,.062f),.034f);kn+=.007f*sinf(kp.x*50+kp.y*30);o=un(o,mk(kn,TIE,.55f,0),.008f);
  // ---- Backpack
  V b=sub(p,v(0,.90f,-.60f));float bw=.020f*noise(v(b.x*4,b.y*4,b.z*4));float bg=box_(v(b.x*(1+.12f*b.y),b.y,b.z),v(.40f,.40f,.215f),.13f)+bw;float gr=.0022f*noise(v(b.x*55,b.y*55,b.z*55))+.0012f*noise(v(b.x*120,b.y*120,b.z*120));
  S pk=mk(bg+gr,mixv(PACK2,PACK,.55f+.45f*noise(v(b.x*7,b.y*7,b.z*7))),.62f,0);
  V fb=sub(b,v(0,.17f,-.045f));float flap=box_(v(fb.x*(1+.1f*fb.y),fb.y,fb.z),v(.425f,.265f,.235f),.13f)+bw;float edge=-.075f-.11f*cosf(cl(b.x/.43f,-1,1)*1.5708f);flap=smax(flap,edge+.06f-fb.y,.02f);S fs=mk(flap+gr,mixv(PACK,mul(PACK,1.22f),.3f+.4f*noise(v(b.x*5,b.y*5,b.z*5))),.55f,0);float fe=fabsf(fb.y-edge-.06f-.035f);if(fe<.0055f&&fabsf(sinf(b.x*130))>.4f){fs.d+=.0045f;fs.c=hex(0xd8c6ff);}
  S pc=mk(box_(sub(b,v(0,-.17f,-.235f)),v(.25f,.15f,.075f),.055f)+gr+bw,PACK2,.6f,0);pk=un(pk,pc,.014f);pk=un(pk,fs,.008f);
  for(int sg=-1;sg<=1;sg+=2){V sp=sub(b,v(sg*.42f,-.16f,-.02f));pk=un(pk,mk(box_(sp,v(.075f,.17f,.13f),.055f)+gr,PACK2,.6f,0),.014f);
    V bs=sub(b,v(sg*.17f,.02f,-.285f));float strp=box_(v(bs.x,bs.y,bs.z+.10f*bs.y*0),v(.034f,.17f,.020f),.010f);S sr=mk(strp+gr,STRAP,.6f,0);if(fabsf(fabsf(bs.x)-.024f)<.004f&&fabsf(sinf(bs.y*140))>.4f){sr.d+=.003f;sr.c=hex(0xc79a62);}pk=un(pk,sr,.004f);V bu=sub(bs,v(0,-.045f,-.022f));float bk=mx(box_(bu,v(.052f,.042f,.013f),.010f),-box_(bu,v(.032f,.022f,.05f),.006f));bk=mn(bk,box_(bu,v(.006f,.030f,.011f),.005f));pk=un(pk,mk(bk,BRASS,.28f,1),.002f);}
  // the rolled mat on top
  V ro=sub(b,v(0,.475f,-.02f));float rr=sqrtf(ro.y*ro.y+ro.z*ro.z),ran=atan2f(ro.y,ro.z);float spi=.007f*sinf((rr*130)-ran);float rl=mx(rr-.118f+.006f*noise(v(ro.x*14,ran*2,1)),fabsf(ro.x)-.40f);rl=smax(rr-.118f,fabsf(ro.x)-.40f,.02f)+(fabsf(ro.x)>.38f?spi:0);S rs=mk(rl,(fabsf(ro.x)>.30f&&fabsf(ro.x)<.345f)?ROLL2:ROLL,.9f,0);pk=un(pk,rs,.006f);
  for(int sg=-1;sg<=1;sg+=2){V rb=v(ro.y,ro.x-sg*.20f,ro.z);float w=sqrtf(powf(mx(fabsf(rr-.124f)-.006f,0),2)+powf(mx(fabsf(rb.y)-.026f,0),2))-.007f;pk=un(pk,mk(w,STRAP,.6f,0),.003f);}
  o=un(o,pk,.010f);
  // straps over the shoulders
  {static const float P[7][3]={{.27f,1.16f,-.42f},{.285f,1.335f,-.18f},{.29f,1.31f,.10f},{.315f,1.12f,.34f},{.36f,.88f,.385f},{.43f,.68f,.24f},{.41f,.60f,-.30f}};float best=9,at=0;V n=v(0,0,0);for(int i=0;i<6;i++){V a=v(P[i][0],P[i][1],P[i][2]),c=v(P[i+1][0],P[i+1][1],P[i+1][2]);float tt,d=cone_(q,a,c,0,0,&tt);if(d<best){best=d;at=i+tt;n=sub(q,mixv(a,c,tt));}}
   V cen=v(0,.95f,0);V out=sub(q,cen);out.x*=1;float ol=len(out);out=mul(out,1/ol);float nn=dot(n,out),sdw=sqrtf(mx(best*best-nn*nn,0));float d=sqrtf(powf(mx(sdw-.050f,0),2)+powf(mx(fabsf(nn)-.018f,0),2))-.014f;S sr=mk(d+gr,STRAP,.6f,0);if(fabsf(sdw-.044f)<.0045f&&nn>0&&fabsf(sinf(at*46))>.4f){sr.d+=.004f;sr.c=hex(0xc79a62);}o=un(o,sr,.006f);
   V bu=sub(q,v(.345f,.93f,.425f));bu=ry(bu,.55f);float bk=mx(box_(bu,v(.076f,.050f,.018f),.012f),-box_(bu,v(.054f,.028f,.05f),.008f));o=un(o,mk(bk,BRASS,.28f,1),.002f);}
  // ---- Coffee, held by a round hand
  DC=9;if(R){V c=sub(p,v(.615f,.985f,.60f));c=rz(rx(c,.10f),.06f);float rad=.118f+.10f*(c.y+.17f)*.5f+.012f;float cp=cyl(c,rad,.185f,.012f);DC=cp;o=un(o,mk(cp,CUP,.5f,0),0);float sv=cyl(sub(c,v(0,-.005f,0)),rad+.012f,.085f,.006f)-.0035f*sinf(atan2f(c.x,c.z)*44);o=un(o,mk(sv,SLEEVE,.88f,0),0);
    V lc=sub(c,v(0,.200f,0));float ld=mn(cyl(lc,.158f,.018f,.012f),cyl(sub(lc,v(0,.028f,0)),.140f,.022f,.012f));ld=smax(ld,-cyl(sub(lc,v(0,.056f,0)),.118f,.018f,.008f),.006f);ld=mx(ld,-ell(lc,v(.0f,.04f,.085f),v(.028f,.05f,.012f)));DC=mn(DC,mn(sv,ld));o=un(o,mk(ld,LID,.35f,0),0);
    S hnd=mk(smin(ell(p,v(.700f,.905f,.50f),v(.145f,.140f,.135f)),smin(cone_(p,v(.74f,.93f,.56f),v(.70f,.955f,.715f),.080f,.062f,0),cone_(p,v(.62f,.90f,.46f),v(.505f,.955f,.575f),.075f,.058f,0),.02f),.04f),FUR,.55f,0);DA=mn(DA,mn(hnd.d,DC));o=un(o,hnd,.012f);}
  return o;}
#include "rig.h"
