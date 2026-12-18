#include <stdio.h>
#include <stdlib.h>
#include <string.h>
/* Recorre los 7^9 repartos de toques (cada lámpara 0..6 veces) y mira qué dibujo deja cada uno. */
int main(void){
  const int n=9,q=7; long N=1; for(int i=0;i<n;i++)N*=q;
  unsigned char *visto=calloc(N,1); long repetidos=0, objetivo=0; int mejor=-1, maxs=0; long nmax=0;
  int m[9]={0};
  for(long c=0;c<N;c++){
    long x=c; int s=0; for(int i=0;i<n;i++){m[i]=x%q;x/=q;s+=m[i];}
    long code=0,p=1; int t[9];
    for(int j=0;j<n;j++){int v=0;for(int o=-2;o<=2;o++)v+=m[((j+o)%n+n)%n];t[j]=v%q;code+=t[j]*p;p*=q;}
    if(visto[code])repetidos++; visto[code]=1;
    int es=(t[0]==5); for(int j=1;j<n;j++) if(t[j]) es=0;
    if(es){objetivo++;mejor=s;}
    if(s>maxs){maxs=s;nmax=0;} if(s==maxs)nmax++;
  }
  printf("dibujos distintos alcanzados: %ld de %ld, repetidos: %ld\n",N-repetidos,N,repetidos);
  printf("repartos que dan «solo la 1 en azul»: %ld, con %d toques\n",objetivo,mejor);
  printf("reparto más largo: %d toques (%ld así)\n",maxs,nmax);
  return 0;
}
