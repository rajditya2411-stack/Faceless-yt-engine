"""Build the Lantern Steps reference segment at its blueprint coordinates."""
from pathlib import Path
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
palette = {
    "base":(.38,.43,.40), "stone":(.69,.64,.53), "road":(.25,.30,.33),
    "concrete":(.78,.72,.62), "ochre":(.76,.52,.31), "teal":(.30,.52,.50),
    "clay":(.65,.34,.26), "navy":(.20,.28,.34), "cream":(.89,.82,.64),
    "dark":(.17,.25,.27), "window":(.36,.52,.57), "amber":(.96,.72,.38),
    "track":(.35,.28,.24), "plant":(.35,.49,.31), "leaf":(.52,.62,.32),
    "pause":(.79,.56,.25),
}
lines = ['units("m")']


def part(name, shape, color):
    lines.append(f'{name} = {shape} | mat("{color}",color={palette[color]})')


def box(name, size, at, color, rotation=None):
    w,d,h=size
    rot=f",rot={rotation}" if rotation else ""
    part(name,f"box({w},{d},{h},at={at}{rot})",color)


def strip(name,size,at,count,step,color):
    w,d,h = size
    part(name,f"box({w},{d},{h},at={at}) | pattern_linear({count},step={step})",color)


def house(name,x,y,color,roof):
    south=y-6.5
    box(name+"_plinth",(12.5,13.4,.45),(x,y,1.025),"stone")
    box(name+"_body",(12,13,5.15),(x,y,3.79),color)
    for i in range(8):
        box(f"{name}_siding_{i}",(11.96,.037,.033),(x,south-.02,1.43+i*.62),"stone")
    box(name+"_roof_outline",(12.5,13.5,.24),(x,y,6.47),"cream")
    box(name+"_roof",(12.42,13.36,.41),(x,y,6.72),roof)
    box(name+"_chimney",(.76,.92,1.29),(x+3.8,y+3.6,7.38),"clay")
    box(name+"_chimney_crown",(1.05,1.18,.16),(x+3.8,y+3.6,8.07),"stone")
    for j,dx in enumerate((-3.72,3.30)):
        wx=x+dx
        box(f"{name}_frame_{j}",(2.05,.14,2.04),(wx,south-.06,3.73),"cream")
        box(f"{name}_glazing_{j}",(1.82,.045,1.81),(wx,south-.146,3.73),"amber" if j==0 else "window")
        box(f"{name}_jamb_{j}",(.10,.07,1.84),(wx,south-.18,3.73),"cream")
        box(f"{name}_mullion_{j}",(1.88,.07,.10),(wx,south-.18,3.70),"cream")
        box(f"{name}_sill_{j}",(2.27,.44,.12),(wx,south-.20,2.71),"cream")
    box(name+"_entry_reveal",(2.05,.27,2.69),(x,south-.06,2.61),"cream")
    box(name+"_entry_slab",(1.76,.12,2.43),(x,south-.25,2.61),"navy" if color!="teal" else "ochre")
    box(name+"_entry_latch",(.11,.14,.11),(x+.65,south-.36,2.68),"pause")
    box(name+"_porch",(5.32,2.17,.36),(x,south-1.07,1.0),"stone")
    for n in range(2):
        box(f"{name}_step_{n}",(2.4,.48,.12+.13*n),(x,south-2.47+.43*n,.86+.07*n),"concrete")
    box(name+"_hood",(5.42,2.45,.21),(x,south-1.08,4.28),roof,(8,0,0))
    for j,dx in enumerate((-2.42,2.42)):
        box(f"{name}_column_{j}",(.16,.16,3.00),(x+dx,south-1.99,2.72),"cream")
        box(f"{name}_rail_{j}",(.13,1.69,.12),(x+dx,south-1.15,2.12),"cream")
        strip(f"{name}_baluster_{j}",(.058,.060,.90),(x+dx,south-1.84,1.61),4,(0,.44,0),"concrete")
    box(name+"_sconce",(.25,.20,.31),(x-1.28,south-.17,3.24),"amber")


def build():
    box("lantern_pilot_subgrade",(77,49,.63),(76.5,-129,.485),"base")
    box("porch_lane",(63,5.50,.12),(84,-140,.86),"road")
    box("north_slab",(61,2,.15),(84,-136.17,.88),"stone")
    box("south_slab",(61,1.7,.15),(84,-143.57,.88),"stone")
    box("lantern_arterial",(12,49,.13),(74,-129,.871),"road")
    strip("lantern_crosswalk",(10.5,.29,.020),(74,-136.75,.963),8,(0,.36,0),"cream")
    strip("north_curb_joints",(.044,1.9,.015),(82,-136.17,.965),17,(2.0,0,0),"track")
    strip("lane_dash",(1.65,.105,.014),(86,-140,.929),6,(4.35,0,0),"cream")
    box("tram_ballast",(4.1,47,.12),(48,-129,.86),"stone")
    for i,x in enumerate((47.26,48.74)):
        box(f"tram_rail_{i}",(.097,47,.10),(x,-129,.97),"track")
    strip("tram_sleepers",(3.0,.135,.09),(48,-150,.90),64,(0,.68,0),"track")
    box("tram_platform",(13,9.3,.35),(56.9,-127,1.0),"concrete")
    box("tram_platform_edge",(.15,9.2,.11),(50.42,-127,1.23),"pause")
    box("shelter_roof",(6.30,3.22,.22),(62,-127,3.82),"teal")
    box("shelter_cap",(6.42,3.30,.075),(62,-127,3.95),"cream")
    for i,(x,y) in enumerate([(59.2,-128.4),(64.8,-128.4),(59.2,-125.55),(64.8,-125.55)]):
        box(f"shelter_post_{i}",(.135,.135,2.61),(x,y,2.43),"dark")
    box("shelter_windscreen",(5.48,.092,1.3),(62,-125.61,2.63),"window")
    box("shelter_windscreen_stripe",(5.47,.11,.11),(62,-125.61,2.48),"cream")
    box("shelter_bench",(2.8,.48,.16),(62,-126.17,1.74),"ochre")
    box("shelter_sign",(2.8,.15,.40),(62,-128.57,3.48),"dark")
    box("shelter_sign_panel",(2.6,.035,.23),(62,-128.67,3.48),"cream")
    box("shelter_paving_link",(5.2,9.4,.17),(61.3,-133,.89),"stone")
    house("nell_house",95,-127,"teal","navy")
    house("neighbor_east",110,-126.6,"ochre","track")
    house("neighbor_north",94,-112,"clay","navy")
    for i,(x,y) in enumerate([(57,-135),(82,-134),(88,-134),(103,-134),(113,-146)]):
        box(f"planter_{i}",(1.16,1.10,.47),(x,y,1.035),"clay")
        box(f"foliage_{i}",(.95,.86,.51),(x,y,1.40),"plant")
    for i,(x,y) in enumerate([(67,-133),(81,-143),(106,-138)]):
        part(f"lamp_post_{i}",f"cyl(.095,3.64,segs=12,at=({x},{y},2.62))","dark")
        box(f"lamp_cap_{i}",(.36,.36,.14),(x,y,4.47),"dark")
        box(f"lamp_emit_{i}",(.24,.24,.21),(x,y,4.30),"amber")


if __name__=="__main__":
    build()
    pipe=HERE/"lantern-pilot.sculta"
    pipe.write_text("\n".join(lines)+"\n",encoding="utf-8")
    result=subprocess.run([shutil.which("node"),str(ROOT/"sculta-main/bin/sculta.mjs"),"eval","--strict","--scene",
        "--out",str(HERE/"lantern-pilot.glb"),"--render",str(HERE/"lantern-pilot-iso.png"),
        "--view","iso","--size","1200",str(pipe)],text=True,capture_output=True,check=True)
    print(result.stdout.splitlines()[0])
