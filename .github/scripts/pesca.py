# Recortes de los frames que mandó Mati, tal cual: solo se recorta, se saca el fondo y se achica.
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, collections
import sys
U=(sys.argv[1] if len(sys.argv)>1 else ".")+"/"; D="fotos/t3/pesca/"   # uso: python3 .github/scripts/pesca.py <carpeta con los frames>
def quitar(im, es_fondo, semillas=None):
    a=np.array(im.convert("RGBA")); h,w=a.shape[:2]
    f=es_fondo(a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int))
    v=np.zeros((h,w),bool); q=collections.deque()
    borde=[(y,x) for y in range(h) for x in (0,w-1)]+[(y,x) for x in range(w) for y in (0,h-1)]
    for y,x in (semillas or borde):
        if f[y,x] and not v[y,x]: v[y,x]=True; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            Y,X=y+dy,x+dx
            if 0<=Y<h and 0<=X<w and f[Y,X] and not v[Y,X]: v[Y,X]=True; q.append((Y,X))
    m=Image.fromarray((~v*255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
    a[...,3]=np.array(m); return Image.fromarray(a)
def guardar(im,nombre,ancho=None):
    bb=im.getbbox(); im=im.crop(bb)
    if ancho and im.width>ancho: im=im.resize((ancho,round(im.height*ancho/im.width)),Image.LANCZOS)
    im.save(D+nombre,"WEBP",quality=90,method=6); print(nombre,im.size)
blanco=lambda r,g,b:(np.minimum(np.minimum(r,g),b)>236)
azul=lambda r,g,b:(b>r+25)&(b>150)
J=Image.open(U+"a09971d7-image.png").convert("RGB")
# el pingüino con la caña (y el tarro): sin el hilo, que lo dibuja la app
p=J.crop((456,0,724,156)).copy(); d=ImageDraw.Draw(p)
d.rectangle((0,17,11,156),fill="white"); d.rectangle((0,118,78,156),fill="white")
guardar(quitar(p,blanco),"pinguino.webp")
# el pescadito, colgado del anzuelo
guardar(quitar(J.crop((424,277,498,466)),azul),"pez.webp")
# el grande (en el frame entra por la izquierda: la cola no está)
g=J.crop((8,228,362,412)); guardar(quitar(g,azul,[(y,x) for x in range(g.width) for y in (0,g.height-1)]+[(y,g.width-1) for y in range(g.height)]),"grande.webp")
# el puffle
guardar(quitar(Image.open(U+"ba9ef4ac-image.png").convert("RGB"),blanco),"puffle.webp")
gris=lambda r,g,b:(np.minimum(np.minimum(r,g),b)>196)&((np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b))<14)
guardar(quitar(Image.open(U+"bc9307c7-image.jpg").convert("RGB"),gris),"puffle-pincel.webp")
