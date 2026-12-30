"""Author the small W frontage at absolute Selwick coordinates."""
import argparse
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("blueprint", type=Path)
parser.add_argument("sculta_cli", type=Path)
parser.add_argument("avatar", type=Path)
args = parser.parse_args()

city = json.loads(args.blueprint.read_text(encoding="utf-8-sig"))
wash = city["sites"]["W"]
assert city["units"] == "m" and wash["bounds"] == [531,312,549,332]
assert wash["doors"] == {"front":[540,312,6],"rear":[540,332,6]}
assert city["pilot"]["glass_xz"] == [538.6,6.2,541.4,8.2]
palette = {
    "tar":(.15,.20,.23),"slab":(.53,.56,.53),"chalk":(.91,.85,.64),
    "cream":(.90,.79,.59),"tile":(.62,.76,.69),"teal":(.09,.32,.32),
    "plum":(.37,.16,.26),"rose":(.68,.36,.29),"clay":(.43,.27,.21),
    "peach":(.93,.53,.32),"ivory":(.95,.86,.65),"black":(.09,.12,.16),
    "chrome":(.45,.53,.59),"blue":(.16,.27,.42),"linen":(.81,.85,.79),
}
lines = ['units("m")']

def box(name, w,d,h,x,y,z,color):
    lines.append(f'{name} = box({w:g},{d:g},{h:g},at=({x:g},{y:g},{z:g})) | mat("{color}",color={palette[color]})')

def cyl(name,r,h,x,y,z,color,orient=""):
    lines.append(f'{name} = cyl({r:g},{h:g},segs=20,at=({x:g},{y:g},{z:g})){orient} | mat("{color}",color={palette[color]})')

# Strip from market to loop. Both crossings and door sills are flush in the crop.
box("B43_subgrade",36,72,.44,540,320,5.53,"clay")
box("Butter_carriageway",36,10,.25,540,300,5.875,"tar")
box("market_walk",36,7,.25,540,291.5,5.875,"slab")
box("wash_walk",36,7,.25,540,308.5,5.875,"slab")
box("Coral_yard",36,20.5,.25,540,336.25,5.875,"slab")
box("Coral_lane",36,7,.25,540,350,5.875,"tar")
box("Coral_pad",10,5,.05,540,343.5,6.025,"slab")
box("Sheet_crossing",3.4,10,.025,540,300,6.0125,"slab")
for i in range(8):
    box(f"zebra_{i}",3.2,.64,.01,540,295.6+i*1.25,6.032,"chalk")
for i in range(19):
    for j,y in enumerate((293.5,307,310)):
        box(f"paving_joint_{i}_{j}",.022,2,.009,522+2*i,y,6.005,"chrome")
for i in range(12):
    box(f"drain_{i}",.035,.46,.016,534+i*.075,305.3,6.017,"black")

# Film geometry. The two solid facade leaves flank the real open span.
box("W_floor",18,20,.22,540,322,5.89,"tile")
for i,x in enumerate((531.18,548.82)):
    box(f"W_sidewall_{i}",.36,20,8.6,x,322,10.3,"cream")
for i,x in enumerate((535.1,544.9)):
    box(f"W_front_pier_{i}",7.6,.42,3.6,x,312.21,7.8,"tile")
    box(f"W_back_pier_{i}",8,.42,3.6,535 if i==0 else 545,331.79,7.8,"cream")
box("W_header",2.8,.42,1.4,540,312.21,8.9,"teal")
box("W_rear_header",2,.42,1.2,540,331.79,9,"cream")
# Two short sills keep the central 1.6 m door flush.
for i,x in enumerate((538.9,541.1)):
    box(f"W_sidelight_sill_{i}",.6,.36,.2,x,312.18,6.1,"tile")
for i,x in enumerate((538.63,539.18,540.82,541.37)):
    box(f"W_jamb_{i}",.06,.29,2.2,x,312.14,7.1,"teal")
box("W_front_open_leaf",.08,1.6,2.12,540.87,313.02,7.06,"teal")
box("W_rear_open_leaf",.09,2,2.32,541.12,330.8,7.16,"teal")
box("W_stair_partition",.18,14,3.35,545.6,323.5,7.675,"cream")
for i in range(14):
    box(f"W_stair_{i}",1.27,.28,.18*(i+1),547,326+.28*i,6+.09*(i+1),"slab")
box("W_ceiling",18,20,.25,540,322,9.5,"cream")
box("W_flat_mass",17.7,19.7,4.15,540,322,11.8,"cream")
for x in (532,548):
    box(f"W_cornice_{x}",1.1,.68,.26,x,312.2,13.9,"peach")
box("W_eave",18,.78,.22,540,312,13.9,"teal")
box("W_roof",18.2,20.2,.24,540,322,14.57,"plum")
box("W_dormer",3.2,2.2,2,540,313.6,15.4,"cream")
box("W_dormer_glass",2.2,.07,1.28,540,312.45,15.44,"ivory")
box("W_dormer_cap",3.5,2.48,.25,540,313.5,16.52,"plum")
for i,x in enumerate((533.3,536.3,544,547)):
    box(f"W_flat_frame_{i}",1.83,.26,2.1,x,311.98,11.6,"teal")
    box(f"W_flat_glass_{i}",1.55,.1,1.84,x,311.81,11.6,"ivory")
    box(f"W_flat_mullion_{i}",.08,.12,1.83,x,311.75,11.6,"teal")
    box(f"W_flat_sill_{i}",1.99,.45,.12,x,311.9,10.55,"peach")
for i in range(18):
    box(f"W_tile_course_{i}",7.2,.016,.024,535,311.985,6.17+.18*i,"cream")
    box(f"W_tile_east_{i}",7.2,.016,.024,545,311.985,6.17+.18*i,"cream")
for i,y in enumerate((317.6,319.3,321,322.7)):
    box(f"W_drum_cabinet_{i}",1.18,1.5,1.58,534,y,6.79,"ivory")
    for p,r,x,c in (("ring",.52,534.63,"chrome"),("port",.42,534.7,"blue")):
        cyl(f"W_drum_{p}_{i}",r,.10,0,0,0,c,f" | rotate(0,90,0) | translate({x},{y},6.82)")
    box(f"W_drum_status_{i}",.1,.18,.08,534.65,y+.43,7.45,"peach")
for i,y in enumerate((316,322,328)):
    box(f"W_opal_{i}",3,.20,.13,540,y,9.33,"ivory")
for i in range(19):
    box(f"W_floor_joint_x_{i}",.018,19.6,.004,531.45+i*.95,322,6.002,"slab")
for i in range(20):
    box(f"W_floor_joint_y_{i}",17.72,.018,.004,540,312.48+i,6.003,"slab")
for i,y in enumerate((318,324,330)):
    for side in (-1,1):
        box(f"W_aisle_accent_{i}_{'west' if side<0 else 'east'}",.24,.86,.008,540+side*1.14,y,6.004,"cream")
for i,x in enumerate((538.5,541.5)):
    box(f"W_sheet_hook_{i}",.07,.19,.10,x,312.1,8.35,"chrome")
box("W_sheet_folded",1,.51,.12,536,315,7.06,"linen")
box("W_fold_bench",2.8,.9,1,536,315,6.5,"teal")
box("W_sign_panel",5.7,.22,.93,540,311.77,9.3,"teal")
letters = {"W":["10001","10001","10001","10101","01010"],"A":["01110","10001","11111","10001","10001"],
           "S":["01111","10000","01110","00001","11110"],"H":["10001","10001","11111","10001","10001"]}
for i,letter in enumerate("WASH"):
    for row,bits in enumerate(letters[letter]):
        for col,bit in enumerate(bits):
            if bit=="1":
                box(f"W_sign_{i}_{row}_{col}",.128,.025,.128,538.4+i*.85+col*.132,311.64,9.57-row*.132,"ivory")
for i,x in enumerate((535.9,544.1)):
    box(f"W_lamp_arm_{i}",.16,.68,.12,x,311.9,8.55,"teal")
    cyl(f"W_lamp_globe_{i}",.2,.31,x,311.57,8.34,"ivory")

for name,x,w,color in (("coop_edge",524.5,5,"plum"),("bakery_edge",555.5,5,"rose")):
    box(name,w,18,7,x,321,9.5,color)
    box(name+"_awning",w,1.95,.21,x,311.05,9.09,"peach")
    box(name+"_shoplight",w-.8,.10,2.1,x,311.94,7.48,"ivory")
    for offset in (-1.3,0,1.3):
        box(name+"_windowbar_"+str(int(offset*10)).replace("-","m"),.075,.14,2.1,x+offset,311.87,7.48,color)
box("market_arch_lintel",8,1.3,.65,540,287.7,9.15,"plum")
for i,x in enumerate((537.7,542.3)):
    box(f"market_arch_jamb_{i}",.38,1.3,3.2,x,287.7,7.6,"cream")
box("market_board",1.23,.12,.92,538,288,7.25,"clay")
for i,x in enumerate((537.74,538.16,538.42)):
    box(f"market_notice_{i}",.24,.026,.52,x,288.074,7.29,"ivory")
cyl("Coral_flag_post",.05,2.4,544,345,7.2,"teal")
box("Coral_flag",.55,.1,.34,544,345,8.4,"peach")
box("Coral_bus_body",9,2.42,2.65,541.7,350,7.66,"cream")
box("Coral_bus_belt",8.96,.04,.45,541.7,348.77,7.48,"peach")
for i in range(5):
    box(f"Coral_bus_window_{i}",1.28,.042,.74,538.25+i*1.67,348.768,8.34,"blue")
for i,x in enumerate((538.35,545.0)):
    cyl(f"Coral_tire_{i}",.47,.21,0,0,0,"black",f" | rotate(90,0,0) | translate({x},348.91,6.49)")

source = HERE/"B43-washhouse.sculta"
source.write_text("\n".join(lines)+"\n",encoding="utf-8")
out = HERE/"B43-washhouse.glb"
log = subprocess.run(["node",str(args.sculta_cli),"eval","--strict","--scene","--out",str(out),
                      "--render",str(HERE/"overview.png"),"--view","iso","--size","950",str(source)],
                     text=True,capture_output=True)
if log.returncode:
    raise SystemExit(log.stdout+log.stderr)
parts = [line for line in log.stdout.splitlines() if line.startswith("- ") and " WT=" in line]
assert len(parts) == len(lines)-1 and all("WT=ok NM=0 B=0" in line for line in parts)
summary = f"Sculta strict export: {len(parts)} watertight parts, no non-manifold or boundary edges\n"
(HERE/"strict-summary.txt").write_text(summary,encoding="utf-8")
print(summary,end="")
subprocess.run(["node",str(HERE/"render.mjs"),str(out),str(args.avatar)],check=True)

