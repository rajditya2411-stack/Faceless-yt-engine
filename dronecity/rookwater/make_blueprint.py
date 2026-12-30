"""Write Rookwater's surveyed city plan and an annotated map."""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent

# Authoring coordinates are metres, X east, Y north and Z up.
BELTS = (-360,-180,0,180,360)
X_STREETS = (-390,-220,-74,74,220,390)
Y_STREETS = (-270,-90,90,270)
DISTRICTS = [
    ("freight","Freight Basin","west",0,"Brick sheds, rust steel, blue loading doors","A southern canal yard and service bridge approach"),
    ("commons","Brick Commons","west",1,"Red clay apartments, pale lintels, green courts","Dense courtyard housing and corner shops"),
    ("civic","Clock Crown","west",2,"Honey limestone, copper roofs, amber public lamps","Town Hall, the clock and a stepped public square"),
    ("ridge","Reservoir Ridge","west",3,"Slate and sandstone, concrete terraces","Upland reservoir, low houses and planted walks"),
    ("yards","Old Workshops","east",0,"Patina sawtooth roofs, ivory clerestories, orange ironwork","Tram depot and the replacement school"),
    ("lantern","Lantern Steps","east",1,"Teal siding, ochre porches, cream rails","Terraced homes, the shelter and the midnight evacuation"),
    ("school","School Ward","east",2,"Blue brick, pale stone, warm windows","School, sports court and the redevelopment lot"),
    ("glass","North Glass","east",3,"Green glazing, pale concrete, dark slate roofs","Market greenhouse, ferry yard and the north crossing"),
]
BRIDGES = [
    {"id":"service-bridge","y":-270,"use":"road/pedestrian","clear_width":11,"deck_z":4.8},
    {"id":"signal-bridge","y":90,"use":"tram/road/pedestrian","clear_width":15,"deck_z":4.8},
    {"id":"north-bridge","y":270,"use":"road/pedestrian","clear_width":12,"deck_z":4.8},
]
for b in BRIDGES:
    b["profile"] = [[-74,4.6],[-18,4.8],[18,4.8],[74,.8]]

SITES = [
    {"id":"school-site","district":"school","anchor":[126,119,.8],"size":[32,25],
     "parts":[1,6],"entry":[126,106.5,.8],"camera":[114,97,2.25],
     "states":["lit-school","cleared-lot"],"build":"Changeable fence, yard, classroom window and cleared ground with the same curb and yellow boundary."},
    {"id":"town-hall","district":"civic","anchor":[-139,132,4.6],"size":[35,27],
     "parts":[2],"entry":[-139,118.5,4.6],"camera":[-151,106,6.05],
     "states":["map-on","map-off"],"build":"Clock above a public display, stairs, plaza, amber colonnade and illuminated map with an independently removable street label."},
    {"id":"lantern-shelter","district":"lantern","anchor":[62,-127,.8],"size":[6,3],
     "parts":[2,3,5,6],"entry":[62,-125.5,.8],"camera":[66,-121,2.15],
     "states":["quiet","flashing","boarding"],"build":"Glass shelter, bench, rail edge, amber light, clear walk toward the platform and lantern-green curb markers."},
    {"id":"nell-house","district":"lantern","anchor":[95,-127,.8],"size":[12,13],
     "parts":[2,5],"entry":[95,-133.5,.8],"camera":[87,-142,2.25],
     "states":["kitchen-lit","door-open"],"build":"One furnished kitchen, street-facing window, raised porch, side path and positions for the map drawer, coat hook and shoes."},
    {"id":"tram","district":"lantern","anchor":[48,-127,.8],"size":[3,11],
     "parts":[1,3,4,5,6],"entry":[49.5,-127,.8],"camera":[54,-121,2.25],
     "states":["doors-closed","doors-open","school-display","lantern-display"],"build":"Movable tram with independent doors, destination housing, handrail, benches, windows and driver's console. Origin at floor centre."},
    {"id":"bridge-overlook","district":"school","anchor":[96,90,.8],"size":[16,14],
     "parts":[4],"entry":[96,97,.8],"camera":[28,84,5.6],
     "states":["night"],"build":"Signal Bridge eastern approach and bell. Preserve a south-facing sightline along the east quay toward the marked roofs."},
    {"id":"lantern-evacuation","district":"lantern","anchor":[132,-119,.8],"size":[112,52],
     "parts":[5,6],"entry":[132,-145,.8],"camera":[116,-154,2.25],
     "states":["quiet","occupied","evacuated"],"build":"Repeatable house modules with occupied windows and openable foreground doors, marked curb, upper-road rig silhouettes and an unobstructed route to the shelter."},
    {"id":"tram-workshop","district":"yards","anchor":[114,-237,.8],"size":[30,21],
     "parts":[6],"entry":[99,-237,.8],"camera":[85,-227,2.25],
     "states":["service-shed","morning-classroom"],"build":"Sawtooth shed with large rail-facing windows, movable desks, chalkboard and unobstructed view from the tram."},
]
TRACK = [[114,-237,.8],[48,-237,.8],[48,-127,.8],[48,72,.8],[18,90,4.8],
         [-18,90,4.8],[-74,90,4.6],[-18,90,4.8],[18,90,4.8],
         [48,108,.8],[48,119,.8],[122,119,.8]]
for index in (3,9):
    TRACK[index][0] = 74


def design():
    districts, blocks = [], []
    for id_,name,bank,belt,palette,program in DISTRICTS:
        west = bank=="west"
        (xmin,xmax),z = ((-480,-18),4.6) if west else ((18,480),.8)
        ymin,ymax = BELTS[belt:belt+2]
        districts.append({"id":id_,"name":name,"bounds":[xmin,ymin,xmax,ymax],"z":z,
                          "palette":palette,"program":program})
        xs = [xmin,*[x for x in X_STREETS if xmin<x<xmax],xmax]
        for i,(left,right) in enumerate(zip(xs,xs[1:]),1):
            for j,(low,high) in enumerate(zip([ymin,(ymin+ymax)/2],[(ymin+ymax)/2,ymax]),1):
                edge = (west and i==4) or (not west and i==1)
                blocks.append({"id":f"{id_}-{i}{j}","district":id_,
                  "envelope":[left+8,low+9,right-8,high-9],
                  "use":"quay and small service plots" if edge else program,
                  "height_range_m":[3,9] if edge else [4,24] if id_=="civic" else [3,12]})
    roads=[]
    for x in X_STREETS:
        ys = sorted({-360,*Y_STREETS,360,-140} if x in {74,220} else {-360,*Y_STREETS,360})
        roads.append({"id":f"north-south-{'w' if x<0 else 'e'}{abs(x)}","width":12 if abs(x)==74 else 10,
                      "points":[[x,y,4.6 if x<0 else .8] for y in ys]})
    for y in Y_STREETS:
        b=next((bridge for bridge in BRIDGES if bridge["y"]==y),None)
        if b:
            roads.append({"id":b["id"],"width":b["clear_width"],"points":[[-480,y,4.6],[-390,y,4.6],
                          [-220,y,4.6],*[[x,y,z] for x,z in b["profile"]],
                          [220,y,.8],[390,y,.8],[480,y,.8]]})
        else:
            roads.extend([{"id":f"quay-cross-{side}90","width":10,"points":[[x,y,z] for x in xs]}
                for side,z,xs in [("w",4.6,[-480,-390,-220,-74,-21]),("e",.8,[21,74,220,390,480])]])
    roads.append({"id":"lantern-porch-lane","width":5.5,
                  "points":[[55,-140,.8],[74,-140,.8],[114,-140,.8],[220,-140,.8]]})
    return {"version":1,"city":"Rookwater","units":"m","coordinate_system":"X east, Y north, Z up; GLB (x,z,-y)",
            "bounds":[-480,-360,480,360],"canal":{"bounds":[-18,-360,18,360],"surface_z":0},
            "districts":districts,"blocks":blocks,"roads":roads,"bridges":BRIDGES,
            "story_sites":SITES,"tram_route":TRACK,
            "first_block":{"id":"lantern-pilot","covered_blocks":["lantern-11","lantern-21"],
             "decision":"review street-level corridor before expanding",
             "extent":[20,-176,114,-93],"camera":[72,-137,2.25],"target":[92,-131,2.05],
             "note":"Build the shelter and Nell's house as one hero street segment spanning the quay plots and first house frontage."}}


def draw(plan):
    width,height=1500,1100
    im=Image.new("RGB",(width,height),"#e8e6dd")
    d=ImageDraw.Draw(im)
    def font(size,bold=False):
        return ImageFont.truetype("segoeuib.ttf" if bold else "segoeui.ttf",size)
    def point(x,y):
        return (55+(x+480)*1.15,145+(360-y)*1.15)
    def rect(bounds):
        x0,y0,x1,y1=bounds
        return (*point(x0,y1),*point(x1,y0))
    d.text((54,38),"ROOKWATER",font=font(57,True),fill="#20363c")
    d.text((58,106),"WHOLE-CITY PLAN   /   960 × 720 m   /   NORTH ↑",font=font(22,True),fill="#486066")
    hues=["#c5a088","#bb8974","#d3bc93","#a7b4a0","#8caeaa","#a4b7a0","#a9bac9","#96b7a6"]
    for district,color in zip(plan["districts"],hues):
        d.rectangle(rect(district["bounds"]),fill=color,outline="#f2e8d2",width=2)
    d.rectangle(rect(plan["canal"]["bounds"]),fill="#346977")
    for block in plan["blocks"]:
        d.rectangle(rect(block["envelope"]),outline="#627775",width=1)
    for road in plan["roads"]:
        d.line([point(x,y) for x,y,z in road["points"]],fill="#3e5357",width=round(road["width"]*1.15))
    d.line([point(x,y) for x,y,z in plan["tram_route"]],fill="#f6bf42",width=4)
    for i,district in enumerate(plan["districts"],1):
        x0,y0,x1,y1=district["bounds"]
        tx,ty=point(x0+22,y1-28)
        d.text((tx,ty),district["name"],font=font(24,True),fill="#25373d")
    for i,site in enumerate(plan["story_sites"],1):
        x,y=point(*site["anchor"][:2])
        if site["id"]=="tram":
            x-=13
        if site["id"]=="lantern-shelter":
            x+=10
        d.ellipse((x-13,y-13,x+13,y+13),fill="#25373d",outline="#ffdb73",width=2)
        d.text((x,y-1),str(i),font=font(15,True),anchor="mm",fill="white")
        d.text((1190,199+(i-1)*42),f"{i}  {site['id'].replace('-', ' ')}",font=font(21),fill="#20363c")
    d.text((1189,150),"FILM LOCATIONS",font=font(23,True),fill="#20363c")
    d.line((1190,565,1230,565),fill="#f6bf42",width=5)
    d.text((1245,553),"Tram corridor",font=font(21),fill="#20363c")
    d.text((1190,620),"West bank  +4.6 m",font=font(21),fill="#20363c")
    d.text((1190,655),"East bank  +0.8 m",font=font(21),fill="#20363c")
    d.text((1190,690),"Canal  0.0 m",font=font(21),fill="#20363c")
    d.text((56,1011),"Roads are shown in charcoal. Parcel envelopes use thin outlines.",font=font(20),fill="#25373d")
    im.save(HERE/"city-map.png",optimize=True)


if __name__=="__main__":
    plan=design()
    (HERE/"city-blueprint.json").write_text(json.dumps(plan,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    draw(plan)
