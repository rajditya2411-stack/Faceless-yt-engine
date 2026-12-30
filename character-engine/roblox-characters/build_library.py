"""Build the original sixteen-character block cast with Sculta."""

from dataclasses import dataclass
from pathlib import Path
import importlib.util
import json
import shutil
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFont


HERE = Path(__file__).resolve().parent
ENGINE = HERE.parent
CLI = ENGINE.parent / "sculta-main" / "bin" / "sculta.mjs"
MODELS = HERE / "models"


@dataclass(frozen=True)
class Avatar:
    name: str
    group: str
    scale: float
    skin: str
    hair_color: str
    shirt: str
    pants: str
    accent: str
    hair: str
    outfit: str
    face: str
    description: str


CAST = (
    Avatar("Mara","adult_woman",.83,"DCA67B","853F28","277E77","51444B","E8E0C8","bob","cardigan","calm","Copper bob and teal cardigan"),
    Avatar("Tess","adult_woman",.84,"8B553B","29212A","B55267","343B53","EDBE75","puff","hoodie","grin","High puff and raspberry hoodie"),
    Avatar("June","adult_woman",.82,"F1C39D","533425","DFA83F","68734B","EEE2C8","braid","overalls","smile","Side braid and olive overalls"),
    Avatar("Nadia","adult_woman",.87,"A66B47","221F2E","5D5798","273844","79C6C7","long","jacket","square_glasses","Long side locks and violet jacket"),
    Avatar("Leon","adult_man",.91,"D6A87F","4C342D","687B45","33414C","DDD5BF","quiff","jacket","calm","Swept hair and olive field jacket"),
    Avatar("Ivo","adult_man",.87,"E4B083","A27648","466483","343B4A","DBA15B","crop","workshirt","stubble","Sandy crop and blue work shirt"),
    Avatar("Kiran","adult_man",.89,"B37A51","2B2528","B34935","3A4048","EAE1C5","cap","jersey","grin","Brick-red jersey and cream cap"),
    Avatar("Malik","adult_man",.90,"754932","2A2020","356787","474553","E8B656","coils","vest","beard","Coiled hair and yellow-trimmed utility vest"),
    Avatar("Renn","older_man",.81,"D9AE8A","B9B4A7","946044","544C4A","E2CDA0","receding","cardigan","moustache","Silver temples and rust cardigan"),
    Avatar("Venn","older_man",.87,"BA886E","A69F9A","3B4859","333A43","C58D58","comb","coat","square_glasses","Silver comb-over and brass-clasp coat"),
    Avatar("Edda","older_woman",.80,"C99E7E","CBC1BB","53677D","3C424F","B6CFD5","bun","coat","round_glasses","Silver low bun and slate coat"),
    Avatar("Suri","older_woman",.79,"8E573C","C0BCC2","8F536A","4A464C","EBC47D","curly","scarf","calm","Soft grey curls and gold scarf"),
    Avatar("Max","boy",.62,"EDBC83","5C3826","347CCB","47536E","EDAF42","cap","hoodie","grin","Cobalt hoodie and yellow cap"),
    Avatar("Oli","boy",.59,"A66B49","342737","4F9A66","42536D","F4DB94","coils","jersey","smile","Green jersey and short curls"),
    Avatar("Nell","girl",.62,"F3BD94","644133","BB4C52","3E557F","E9CD9C","beanie","scarf","calm","Red knit cap and cream scarf"),
    Avatar("Iris","girl",.58,"8C553E","2D2531","9375B1","5F617F","FED278","pigtails","overalls","smile","Twin puffs and lilac overalls"),
)

GROUP_LABELS = {
    "adult_woman": "Adult woman", "adult_man": "Adult man",
    "older_man": "Older man", "older_woman": "Older woman",
    "boy": "Boy", "girl": "Girl",
}
INK = "26222B"
CREAM = "E9E3D6"


class Model:
    def __init__(self, avatar):
        self.avatar = avatar
        self.lines = ['units("m")', ""]
        self.name_set = set()

    def part(self, name, shape, color):
        if name in self.name_set:
            raise ValueError(f"Duplicate mesh {name}")
        self.name_set.add(name)
        floats = tuple(round(int(color[i:i+2],16)/255,5) for i in (0,2,4))
        child_head = ""
        if self.avatar.group in {"boy","girl"} and name.startswith("head_"):
            child_head = " | move(0,0,-1.65) | scale(1.15,1.10,1.12) | move(0,0,1.65)"
        s = self.avatar.scale
        self.lines.append(f'{name} = {shape}{child_head} | scale({s},{s},{s}) | mat("s{color}",color={floats})')

    def box(self, name, size, at, color, bevel=.012, rot=0):
        w,d,h = size
        shape = f"box({w},{d},{h}) | bevel(all,{bevel},segs=1)"
        if rot:
            shape += f" | rot(0,{rot},0)"
        self.part(name,shape+f" | move{at}",color)

    def ball(self, name, sizes, at, color):
        self.part(name,f"sphere(1,segs=10,rings=6) | scale{sizes} | move{at}",color)

    def line(self, name, points, radius, color):
        self.part(name,f"tube({points},r={radius})",color)

    def build(self):
        a = self.avatar
        self.part("head_skin","box(0.50,0.42,0.47) | bevel(all,0.081,segs=2) | move(0,0.008,1.89)",a.skin)
        self.box("torso_shirt",(.62,.32,.65),(0,0,1.28),a.shirt,.018)
        for side, x, lx in [("left",-.438,-.153),("right",.438,.153)]:
            long = a.outfit in {"jacket","hoodie","cardigan","coat","scarf"}
            h = .492 if long else .286
            self.box(f"{side}_arm_sleeve",(.232,.294,h),(x,0,1.58-h/2),a.shirt,.015)
            self.box(f"{side}_arm_hand",(.214,.279,.372),(x,0,1.128),a.skin,.020)
            if long:
                self.box(f"{side}_arm_cuff",(.230,.292,.052),(x,0,1.098),a.accent,.008)
            self.box(f"{side}_leg_pants",(.278,.302,.80),(lx,0,.54),a.pants,.018)
            self.box(f"{side}_leg_shoe",(.283,.358,.160),(lx,.017,.102),INK,.018)
            self.box(f"{side}_leg_sole",(.286,.364,.048),(lx,.017,.026),CREAM,.012)
        self.clothes()
        self.hairstyle()
        self.expression()

    def clothes(self):
        a = self.avatar
        if a.outfit == "overalls":
            self.box("torso_bib",(.395,.066,.316),(0,.16,1.265),a.pants,.018)
            for i, x in enumerate((-.16,.16)):
                self.box(f"torso_strap_{i}",(.083,.043,.195),(x,.169,1.497),a.pants)
                self.ball(f"torso_button_{i}",(.020,.012,.019),(x,.201,1.396),a.accent)
            self.box("torso_bib_pocket",(.17,.027,.093),(0,.209,1.258),a.accent)
        elif a.outfit == "hoodie":
            self.box("torso_hood",(.344,.111,.173),(0,-.14,1.525),a.accent,.03)
            self.box("torso_pouch",(.33,.04,.131),(0,.171,1.125),a.accent,.019)
            for i, x in enumerate((-.055,.055)):
                self.box(f"torso_drawstring_{i}",(.017,.021,.167),(x,.173,1.451),CREAM,.004)
        elif a.outfit in {"jacket","cardigan","coat","vest"}:
            inset = a.accent if a.outfit!="coat" else CREAM
            self.box("torso_underlayer",(.20,.024,.54),(0,.169,1.296),inset)
            for i, sign in enumerate((-1,1)):
                x = sign*.137
                self.box(f"torso_lapel_{i}",(.074,.043,.242),(x,.171,1.461),a.shirt,.010,rot=sign*19)
                self.box(f"torso_pocket_{i}",(.127,.042,.081),(sign*.195,.169,1.136),a.accent,.010)
            for i in range(3):
                self.ball(f"torso_fastener_{i}",(.018,.01,.018),(.104,.196,1.17+i*.080),a.accent)
            if a.outfit == "vest":
                for i,x in enumerate((-.22,.22)):
                    self.box(f"torso_reflective_{i}",(.071,.025,.43),(x,.195,1.328),a.accent)
        elif a.outfit == "scarf":
            self.box("torso_scarf_wrap",(.43,.055,.093),(0,.168,1.552),a.accent,.019)
            self.box("torso_scarf_tail",(.129,.055,.252),(.107,.194,1.434),a.accent,.015,rot=-11)
        else:
            self.box("torso_collar",(.24,.037,.071),(0,.169,1.56),a.accent)
            self.box("torso_chest_stripe",(.51,.022,.061),(0,.163,1.355),a.accent)
            if a.outfit == "workshirt":
                self.box("torso_work_pocket",(.135,.037,.106),(-.178,.168,1.302),a.accent)

    def hairstyle(self):
        a = self.avatar
        h = a.hair_color
        # A tight base cap joins the silhouette pieces across all profiles.
        if a.hair not in {"receding","cap","beanie"}:
            self.box("head_hair_base",(.514,.426,.143),(0,-.011,2.095),h,.041)
        profiles = {
            "bob":[(-.207,-.029,1.938,.128,.362,.321),(.207,-.029,1.938,.128,.362,.321),
                   (0,-.169,1.953,.43,.147,.31),(-.078,.155,2.074,.29,.109,.078)],
            "braid":[(-.086,.153,2.07,.273,.111,.075),(.19,-.14,1.94,.15,.192,.26),
                     (.197,-.127,1.77,.115,.143,.16),(.203,-.102,1.665,.10,.11,.106)],
            "long":[(-.207,-.02,1.912,.13,.35,.361),(.205,-.03,1.89,.13,.34,.397),
                    (0,-.155,1.91,.42,.15,.37),(.074,.157,2.06,.253,.113,.084)],
            "quiff":[(-.092,.076,2.166,.277,.203,.119),(.103,.046,2.148,.229,.18,.089)],
            "crop":[(-.137,.139,2.067,.17,.124,.078),(.051,.143,2.066,.236,.115,.07)],
            "comb":[(-.084,.067,2.15,.318,.213,.083),(-.205,-.023,1.993,.107,.306,.188),
                    (.209,-.03,1.998,.102,.31,.181)],
            "receding":[(-.211,-.04,1.967,.119,.32,.21),(.211,-.04,1.966,.119,.32,.21),
                         (0,-.178,2.007,.422,.11,.166)],
            "bun":[(-.082,.143,2.063,.292,.129,.077),(0,-.21,1.947,.268,.243,.222)],
        }
        if a.hair in profiles:
            for i,(x,y,z,w,d,height) in enumerate(profiles[a.hair]):
                self.box(f"head_hair_profile_{i}",(w,d,height),(x,y,z),h,.025)
        elif a.hair in {"puff","coils","curly","pigtails"}:
            sites = {
                "puff":[(.03,-.095,2.233,.194),(-.14,.056,2.117,.104),(.143,.034,2.116,.104)],
                "coils":[(-.15,.093,2.12,.086),(0,.119,2.15,.095),(.145,.089,2.124,.092),
                          (-.09,-.078,2.184,.104),(.095,-.08,2.177,.103)],
                "curly":[(-.174,.037,2.061,.107),(.169,.031,2.061,.103),(0,.089,2.147,.125),
                          (-.10,-.10,2.13,.126),(.113,-.104,2.129,.127)],
                "pigtails":[(-.246,-.091,2.015,.121),(.246,-.091,2.015,.121),
                             (-.093,.121,2.11,.096),(.088,.124,2.105,.090)],
            }
            for i,(x,y,z,r) in enumerate(sites[a.hair]):
                self.ball(f"head_curl_{i}",(r,r,r),(x,y,z),h)
            if a.hair == "pigtails":
                for i,x in enumerate((-.217,.217)):
                    self.ball(f"head_hair_tie_{i}",(.048,.043,.052),(x,-.008,2.041),a.accent)
        else:
            hat = a.accent if a.hair == "cap" else a.shirt
            self.box("head_hat_crown",(.525,.432,.144),(0,-.018,2.116),hat,.039)
            self.box("head_hat_band",(.532,.438,.063),(0,-.018,2.061),hat,.017)
            self.box("head_hat_hair",(.496,.071,.134),(0,-.202,2.016),h,.020)
            if a.hair == "cap":
                self.box("head_hat_brim",(.36,.177,.046),(.005,.238,2.07),a.shirt,.013)
            else:
                self.ball("head_hat_pom",(.067,.065,.061),(0,-.021,2.23),a.accent)

    def expression(self):
        a = self.avatar
        older = a.group.startswith("older")
        for i, x in enumerate((-.091,.091)):
            self.ball(f"head_eye_{i}",(.023,.011,.031), (x,.224,1.928),INK)
            angle = (-1 if i==0 else 1)*6
            self.box(f"head_brow_{i}",(.063,.018,.017),(x,.22,1.985),
                     a.hair_color,.005,angle)
            if older:
                self.box(f"head_eye_crease_{i}",(.040,.012,.012),(x*1.47,.22,1.878),
                         a.hair_color,.003,-angle)
        depth = .014 if a.face=="calm" else .052 if a.face=="grin" else .038
        smile = [(x,.230,round(1.842-depth*(1-abs(x)/.074),4))
                 for x in (-.074,-.044,0,.044,.074)]
        self.line("head_mouth",smile,.009,INK)
        if a.face in {"square_glasses","round_glasses"}:
            for i, x in enumerate((-.091,.091)):
                if a.face=="round_glasses":
                    self.part(f"head_frame_{i}",
                              f"torus(0.067,0.008,segs=18,rings=6) | rot(90,0,0) | move({x},0.241,1.932)",INK)
                else:
                    outline = [(x-.064,.242,1.889),(x-.064,.242,1.969),(x+.064,.242,1.969),
                               (x+.064,.242,1.889),(x-.064,.242,1.889)]
                    self.line(f"head_frame_{i}",outline,.009,INK)
            self.box("head_frame_bridge",(.057,.018,.014),(0,.245,1.949),INK,.004)
        elif a.face == "moustache":
            for i, x in enumerate((-.037,.037)):
                self.ball(f"head_moustache_{i}",(.048,.016,.019),(x,.231,1.856),a.hair_color)
        elif a.face in {"stubble","beard"}:
            height = .030 if a.face=="stubble" else .069
            self.box("head_jaw_hair",(.246,.053,height),(0,.192,1.737+height*.22),
                     a.hair_color,.012)


def load_renderer():
    spec = importlib.util.spec_from_file_location("block_avatar_renderer", ENGINE/"block-avatar-test"/"render_avatar.py")
    renderer = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(renderer)
    return renderer


def card_sheet(records, renderer):
    width, height = 1680, 2064
    canvas = Image.new("RGB",(width,height),"#F2F0E9")
    draw = ImageDraw.Draw(canvas)
    title = ImageFont.truetype("segoeuib.ttf",55)
    large = ImageFont.truetype("segoeuib.ttf",31)
    small = ImageFont.truetype("segoeui.ttf",21)
    draw.text((66,32),"ROBLOX CHARACTERS",font=title,fill="#1C2828")
    draw.text((69,103),"Original block avatar library  /  16 characters",font=small,fill="#50655E")
    for index, row in enumerate(records):
        cx, cy = index%4, index//4
        x,y = 54+cx*397,161+cy*463
        draw.rounded_rectangle((x,y,x+376,y+443),radius=20,fill="white")
        mesh = renderer.load_mesh(HERE/row["model"])
        preview = renderer.frame(mesh,.50,row["pivots"])
        pixels = np.asarray(preview)
        iy, ix = np.where(np.any(pixels<252,axis=2))
        crop = preview.crop((ix.min(),iy.min(),ix.max()+1,iy.max()+1))
        size = (round(crop.width*.70),round(crop.height*.70))
        crop = crop.resize(size,Image.Resampling.LANCZOS)
        canvas.paste(crop,(x+(376-crop.width)//2,y+351-crop.height))
        draw.text((x+24,y+367),row["name"],font=large,fill="#1C2828")
        draw.text((x+24,y+411),GROUP_LABELS[row["group"]],font=small,fill="#50655E")
    canvas.save(HERE/"cast-sheet.png",optimize=True)


def main():
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Node is required for Sculta.")
    MODELS.mkdir(exist_ok=True)
    renderer = load_renderer()
    records = []
    with tempfile.TemporaryDirectory() as temp:
        for avatar in CAST:
            asset_id = avatar.name.lower()
            model = Model(avatar)
            model.build()
            source = Path(temp)/f"{asset_id}.sculta"
            source.write_text("\n".join(model.lines)+"\n",encoding="utf-8")
            target = MODELS/f"{asset_id}.glb"
            result = subprocess.run([node,str(CLI),"eval","--strict","--scene","--out",str(target),str(source)],
                                    text=True,capture_output=True)
            if result.returncode:
                raise RuntimeError(f"{avatar.name}: {result.stderr or result.stdout}")
            print(avatar.name,result.stdout.splitlines()[0],flush=True)
            records.append({
                "id":asset_id,"name":avatar.name,"group":avatar.group,"description":avatar.description,
                "model":target.relative_to(HERE).as_posix(),"mesh_count":len(model.name_set),
                "pivots":{label:[round(n*avatar.scale,6) for n in xyz] for label,xyz in renderer.PIVOTS.items()},
            })
    manifest = {"units":"metres","axes":"glTF Y-up, faces -Z","characters":records}
    (HERE/"catalog.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8")
    card_sheet(records,renderer)


if __name__ == "__main__":
    main()
