// The way out: distances, colors and how much each bone pulls. Each friend includes it at the end.
void field(const float*lo,float st,int nx,int ny,int nz,float*out){setup();const int B=8;
#pragma omp parallel for collapse(3) schedule(dynamic,16)
for(int K=0;K<nz;K+=B)for(int J=0;J<ny;J+=B)for(int I=0;I<nx;I+=B){int e=B/2;float d=map(v(lo[0]+(I+e)*st,lo[1]+(J+e)*st,lo[2]+(K+e)*st)).d;int far=fabsf(d)>B*st*2.2f+.06f;
for(int k=K;k<K+B&&k<nz;k++)for(int j=J;j<J+B&&j<ny;j++)for(int i=I;i<I+B&&i<nx;i++)out[((size_t)k*ny+j)*nx+i]=far?d:map(v(lo[0]+i*st,lo[1]+j*st,lo[2]+k*st)).d;}}
void paint(const float*p,int n,float*col,float*nor){setup();
#pragma omp parallel for schedule(dynamic,512)
for(int i=0;i<n;i++){V q=v(p[3*i],p[3*i+1],p[3*i+2]);S s=map(q);float e=.004f;V g=v(map(add(q,v(e,0,0))).d-map(sub(q,v(e,0,0))).d,map(add(q,v(0,e,0))).d-map(sub(q,v(0,e,0))).d,map(add(q,v(0,0,e))).d-map(sub(q,v(0,0,e))).d);g=mul(g,1/mx(len(g),1e-6f));
float oc=0,w=1;for(int k=1;k<=5;k++){float h=.018f*k*k*.6f;oc+=w*mx(0,h-map(add(q,mul(g,h))).d)/h;w*=.72f;}oc=cl(1-.42f*oc,0,1);float cv=cl(map(add(q,mul(g,-.02f))).d/-.02f,0,1.3f);float edge=ss(.98f,.80f,cv);
V c=mul(s.c,.45f+.55f*oc);c=mixv(c,mul(s.c,1.25f),.25f*edge*(s.r>.2f));col[5*i]=cl(c.x,0,1);col[5*i+1]=cl(c.y,0,1);col[5*i+2]=cl(c.z,0,1);col[5*i+3]=s.r;col[5*i+4]=s.m;nor[3*i]=g.x;nor[3*i+1]=g.y;nor[3*i+2]=g.z;}}
void dist(const float*p,int n,float*o){setup();
#pragma omp parallel for schedule(dynamic,512)
for(int i=0;i<n;i++)o[i]=map(v(p[3*i],p[3*i+1],p[3*i+2])).d;}

void mode(int on){MODE=on;}
void region(const float*p,int n,float*o){setup();for(int i=0;i<n;i++){REG=0;map(v(p[3*i],p[3*i+1],p[3*i+2]));o[i]=REG;}}
// how much each bone pulls: body, head, free arm, coffee arm, legs
void weights(const float*p,int n,float*w){setup();for(int i=0;i<n;i++){V q=v(p[3*i],p[3*i+1],p[3*i+2]);map(q);q.y/=BY;float*o=w+6*i;for(int k=0;k<6;k++)o[k]=0;
float h=ss(.06f,.0f,DH)*ss(.03f,-.03f,DH-DT),left=1-h;V a=v(q.x>0?.40f:-.40f,1.06f,0);float away=len(sub(q,a)),ar=ss(.15f,.0f,DA)*ss(.08f,.42f,away);if(DC>.05f&&q.z<.45f)ar*=ss(.26f,.50f,fabsf(q.x));ar*=left;left-=ar;
float lg=ss(.46f,.26f,q.y)*left,sw=.04f+.20f*ss(.14f,.32f,q.y),s=ss(-sw,sw,q.x);lg*=ss(BACK+.02f,BACK+.18f,q.z);left-=lg;o[0]=left;o[1]=h;o[q.x>0?3:2]=ar;o[4]=lg*(1-s);o[5]=lg*s;}}
float body(){return BY;}
