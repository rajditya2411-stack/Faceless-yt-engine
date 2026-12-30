"""Render a perspective still of Sculta GLBs at an authored camera position."""
import argparse
import json
from pathlib import Path
import struct

import numpy as np
from PIL import Image


def axis(xyz):
    x,y,z=xyz
    return np.array([x,z,-y],dtype=float)


def unit(v):
    return v/np.linalg.norm(v)


def glb_triangles(path, translation=(0,0,0), heading=None):
    data=path.read_bytes()
    magic,version,size,n,_=struct.unpack_from("<4sIIII",data)
    if (magic,version,size)!=(b"glTF",2,len(data)):
        raise ValueError(f"Invalid GLB: {path}")
    doc=json.loads(data[20:20+n])
    def accessor(index):
        a=doc["accessors"][index]
        v=doc["bufferViews"][a["bufferView"]]
        dtype={5123:"<u2",5125:"<u4",5126:"<f4"}[a["componentType"]]
        return np.frombuffer(data,dtype,a["count"]*(3 if a["type"]=="VEC3" else 1),
                             28+n+v.get("byteOffset",0)+a.get("byteOffset",0))
    for node in doc["nodes"]:
        if "mesh" not in node:
            continue
        for mesh in doc["meshes"][node["mesh"]]["primitives"]:
            pts=accessor(mesh["attributes"]["POSITION"]).reshape(-1,3)*node.get("scale",[1,1,1])
            if "rotation" in node:
                q=np.array(node["rotation"])
                v=2*np.cross(q[:3],pts)
                pts=pts+q[3]*v+np.cross(q[:3],v)
            pts=pts+node.get("translation",[0,0,0])
            if heading is not None:
                c,s=np.cos(heading),np.sin(heading)
                pts=pts @ np.array([[c,0,-s],[0,1,0],[s,0,c]])
            pts+=axis(translation)
            triangles=pts[accessor(mesh["indices"])].reshape(-1,3,3)
            color=doc["materials"][mesh["material"]]["pbrMetallicRoughness"]["baseColorFactor"][:3]
            color=np.array(color)
            srgb=np.where(color<=.0031308,color*12.92,1.055*color**(1/2.4)-.055)
            for triangle in triangles:
                yield triangle,srgb


def clip(points,near=.20):
    output=[]
    for a,b in zip(points,np.roll(points,-1,axis=0)):
        front_a,front_b=a[2]>=near,b[2]>=near
        if front_a:
            output.append(a)
        if front_a!=front_b:
            output.append(a+((near-a[2])/(b[2]-a[2]))*(b-a))
    for i in range(1,len(output)-1):
        yield np.array([output[0],output[i],output[i+1]])


def render(triangles,eye,target,width,height,fov):
    eye,target=axis(eye),axis(target)
    forward=unit(target-eye)
    right=unit(np.cross(forward,[0,1,0]))
    up=np.cross(right,forward)
    camera=np.stack([right,up,forward],axis=1)
    focal=height*.5/np.tan(np.deg2rad(fov)*.5)
    t=np.linspace(0,1,height)[:,None,None]
    sky=(np.array([138,169,184])*(1-t)+np.array([246,221,180])*t).astype(np.uint8)
    image=np.repeat(sky,width,axis=1)
    depth=np.zeros((height,width),np.float32)
    sun=unit(np.array([-3.,6.,5.]))
    for points,color in triangles:
        xyz=points-eye
        normal=np.cross(xyz[1]-xyz[0],xyz[2]-xyz[0])
        length=np.linalg.norm(normal)
        if length<1e-10 or normal@xyz[0]>=0:
            continue
        strength=.58+.42*max(0,float(normal@sun)/length)
        rgb=(color*strength*255).astype(np.uint8)
        camera_pts=xyz@camera
        if np.max(camera_pts[:,2])<.20:
            continue
        for tri in clip(camera_pts):
            z=1/tri[:,2]
            screen=np.column_stack((width*.5+tri[:,0]*z*focal,height*.5-tri[:,1]*z*focal))
            x0,y0=np.maximum(0,np.floor(screen.min(axis=0))).astype(int)
            x1,y1=np.minimum((width,height),np.ceil(screen.max(axis=0))).astype(int)
            if x0>=x1 or y0>=y1:
                continue
            a,b=screen[1]-screen[0],screen[2]-screen[0]
            det=a[0]*b[1]-a[1]*b[0]
            if abs(det)<1e-10:
                continue
            dx=np.arange(x0,x1)[None,:]+.5-screen[0,0]
            dy=np.arange(y0,y1)[:,None]+.5-screen[0,1]
            u=(dx*b[1]-dy*b[0])/det
            v=(dy*a[0]-dx*a[1])/det
            zz=z[0]+u*(z[1]-z[0])+v*(z[2]-z[0])
            buffer=depth[y0:y1,x0:x1]
            valid=(u>=0)&(v>=0)&(u+v<=1)&(zz>buffer)
            buffer[valid]=zz[valid]
            image[y0:y1,x0:x1][valid]=rgb
    return Image.fromarray(image)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("city",type=Path)
    p.add_argument("output",type=Path)
    p.add_argument("--eye",nargs=3,type=float,required=True)
    p.add_argument("--target",nargs=3,type=float,required=True)
    p.add_argument("--actor",type=Path)
    p.add_argument("--at",nargs=3,type=float)
    p.add_argument("--fov",type=float,default=47)
    args=p.parse_args()
    data=list(glb_triangles(args.city))
    if args.actor:
        if args.at is None:
            p.error("--actor requires --at")
        dx,dy,_=np.array(args.eye)-args.at
        data.extend(glb_triangles(args.actor,args.at,np.arctan2(-dx,dy)))
    render(data,args.eye,args.target,1280,720,args.fov).save(args.output,optimize=True)


if __name__=="__main__":
    main()
