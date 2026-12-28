// What the four friends share: eyes that shine, a mouth that opens, bones and the way out to Python.
#include "sdf.h"
static V INK_,WHITE,PINK;static int MODE; // MODE 1: eyes shut and mouth open
static _Thread_local float DH,DT,DA,DC,REG; // distance to head, trunk, arms and cup; REG says if a point is of the eyes (1) or the mouth (.5)
static void base(){INK_=hex(0x1c1216);WHITE=hex(0xf8f5ee);PINK=hex(0xff8f7d);}
// Two big round eyes, wide open. They swell out of the face itself, so that they can never float or sink.
static void eyes(V h,V hq,float x,float y,float r,V iris,V skin,S*s){if(h.z<0)return;V e=v((hq.x-x)/r,(hq.y-y)/(r*1.10f),0);float d=len(e);if(d<1.35f)REG=1;if(d>1.2f)return;
  float sd=h.x>0?1:-1,gx=e.x*sd,in=ss(1.02f,.97f,d);s->d-=.36f*r*sqrtf(mx(0,1-d*d));
  float ir=len(v(e.x+.06f,e.y+.02f,0));V c=mixv(INK_,v(1,1,1),ss(.985f,.945f,len(v(e.x,e.y+.05f,0))));c=mixv(c,mul(iris,.42f),ss(.91f,.88f,ir));c=mixv(c,mixv(mul(iris,.72f),mixv(iris,v(1,.95f,.80f),.42f),ss(.25f,-.75f,e.y)),ss(.85f,.82f,ir));c=mixv(c,INK_,ss(.66f,.61f,ir));
  c=mixv(c,v(1,1,1),ss(.33f,.29f,len(v(gx+.10f*sd+.24f,e.y-.34f,0))));c=mixv(c,v(1,1,1),.92f*ss(.16f,.13f,len(v(gx+.10f*sd-.27f,e.y+.33f,0))));
  if(MODE){float l=fabsf(e.y+.20f-.50f*e.x*e.x);c=mixv(INK_,skin,ss(.07f,.12f,l));}
  s->c=mixv(s->c,c,in);s->r+=((MODE?.6f:.06f)-s->r)*in;}
// Paints the mouth. w: half its width; top: its height. cat makes the two small arcs of a muzzle; bend lifts the ends of a smile.
static void mouth(V h,float w,float top,float bend,int cat,S*s){
  float hx=fabsf(h.x),u=hx/w;if(h.z<.25f||hx>w+.06f||h.y>top+.12f||h.y<top-.30f)return;REG=.5f;
  if(!MODE||cat){float k=2*u-1,t=cat?top-.42f*w*(1-k*k):top+bend*u*u,sl=cat?1.7f*fabsf(k):2*bend*u/w;float o=mx(hx-w,0),d=sqrtf((h.y-t)*(h.y-t)/(1+sl*sl)+o*o)-.0105f;if(!MODE){s->c=mixv(INK_,s->c,ss(-.003f,.005f,d));return;}s->c=mixv(INK_,s->c,ss(-.003f,.005f,d));}
  float W=cat?w*.62f:w*.86f,x=hx/W,tp=cat?top-.40f*w*ss(0,.8f,x):top+bend*x*x*.74f,dep=W*.95f,bot=tp-dep*sqrtf(mx(0,1-x*x)),in=mn(mn(h.y-bot,tp-h.y),(W-hx)*.8f),mo=ss(-.004f,.005f,in);V c=mixv(hex(0x7a1f33),hex(0xff8a92),ss(.004f,-.012f,len(v(h.x,(h.y-(top-dep*1.12f))*1.15f,0))-dep*.62f));c=mixv(INK_,c,ss(.003f,.013f,in));s->c=mixv(s->c,c,mo);}
static void blush(V hq,float x,float y,float r,S*s){float d=len(v((hq.x-x)/r,(hq.y-y)/(r*.74f),0));s->c=mixv(s->c,PINK,.72f*ss(1.25f,.25f,d)*(hq.z>.0f));}
// Round limbs, without fingers: they bend without breaking.
static const V SH={.40f,1.06f,.0f},HA={.940f,.850f,.05f}; // arms out: they come down with a bone, so that the armpit never stretches
static S arm(V q,V c){return mk(cone_(q,SH,HA,.150f,.142f,0),c,.55f,0);}
static S leg(V q,V c,V toe){float d=smin(cone_(q,v(.225f,.42f,.0f),v(.235f,.17f,.02f),.200f,.188f,0),ell(q,v(.240f,.120f,.105f),v(.190f,.128f,.215f)),.07f);d=smax(d,.004f-q.y,.035f);S o=mk(d,c,.55f,0);
  if(q.z>.20f&&q.y>.045f&&q.y<.185f){float l=mn(fabsf(q.x-.195f),fabsf(q.x-.285f)),k=ss(.012f,.004f,l)*ss(.185f,.165f,q.y)*ss(.045f,.065f,q.y);o.d+=.006f*k;o.c=mixv(c,toe,k);}return o;}
static float pads(V q){float d=ell(q,v(.240f,.0f,.05f),v(.085f,.03f,.075f));for(int i=-1;i<=1;i++)d=mn(d,ell(q,v(.240f+i*.075f,.0f,.185f-.018f*i*i),v(.032f,.03f,.034f)));return d;}
static float along(V q){return dot(sub(q,SH),v(.935f,-.363f,.087f));} // how far down the arm
// The common body of the friends that wear little: a pear with a soft belly.
static float pear(V p){float b=smin(ell(p,v(0,.80f,.0f),v(.475f,.50f,.41f)),ell(p,v(0,1.12f,-.02f),v(.385f,.25f,.32f)),.12f);return smin(b,ell(p,v(0,.72f,.08f),v(.43f,.35f,.40f)),.10f);}
static float shorts(V p,V q,float hem){float s=smin(ell(p,v(0,.52f,-.01f),v(.480f,.29f,.425f)),cone_(q,v(.23f,.44f,.01f),v(.245f,.28f,.02f),.245f,.238f,0),.09f);return smax(s,hem-p.y,.02f);}
static float sleeve(V q,float to){V d=v(.935f,-.363f,.087f);return smax(cone_(q,SH,add(SH,mul(d,to+.06f)),.196f,.206f,0),along(q)-to,.02f);}
