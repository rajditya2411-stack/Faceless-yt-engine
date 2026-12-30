"""Author and export the Vey Cut set with the local Sculta checkout."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile


HERE = Path(__file__).resolve().parent
CLI = HERE.parents[1] / "sculta-main" / "bin" / "sculta.mjs"
PALETTE = {
    "basalt": (0.23, 0.29, 0.33), "asphalt": (0.25, 0.31, 0.36),
    "concrete": (0.65, 0.66, 0.63), "paving": (0.46, 0.51, 0.52),
    "roof": (0.33, 0.39, 0.43), "water": (0.15, 0.43, 0.49),
    "glass": (0.16, 0.28, 0.34), "amber": (0.96, 0.64, 0.29),
    "rust": (0.63, 0.31, 0.21), "teal": (0.25, 0.46, 0.46),
    "green": (0.33, 0.45, 0.35), "cream": (0.74, 0.72, 0.63),
    "ink": (0.12, 0.17, 0.21),
    "limestone": (0.81, 0.76, 0.64), "sandstone": (0.72, 0.60, 0.48),
    "brick": (0.64, 0.33, 0.25), "tile": (0.72, 0.47, 0.34),
    "clay": (0.54, 0.24, 0.22), "mustard": (0.83, 0.64, 0.32),
    "patina": (0.33, 0.56, 0.50), "verdigris": (0.22, 0.42, 0.41),
    "blue": (0.34, 0.47, 0.57), "glazing": (0.21, 0.34, 0.41),
    "lit_glass": (0.93, 0.73, 0.48), "paint": (0.81, 0.78, 0.67),
    "bronze": (0.62, 0.44, 0.25), "lawn": (0.38, 0.45, 0.32),
    "hedge": (0.24, 0.39, 0.33), "foliage": (0.43, 0.56, 0.34),
    "ochre_leaf": (0.67, 0.62, 0.33), "soil": (0.49, 0.48, 0.44),
    "quay_water": (0.22, 0.48, 0.53), "basin_water": (0.12, 0.35, 0.42),
    "gravel": (0.60, 0.58, 0.52), "rail": (0.38, 0.30, 0.26),
}

CITY_BOUNDS = (-343, 313, -280, 280)
DISTRICTS = [
    ("crown_extension", "Upper Crown", (-70, 153, 6), "Limestone civic terraces and terracotta service cores"),
    ("lantern", "Lantern Row", (-174, 0, 6), "Warm street walls, recessed courts and teal storefronts"),
    ("west_garden", "Terrace Gardens", (-259, 21, 6), "A terraced park with a basin, tree walks and stone pavilions"),
    ("station", "North Station", (-212, 195, 6), "Rail platforms and a ribbed train hall"),
    ("cistern", "South Cistern", (-178, -175, 6), "Ochre rowhouses, a circular water tower and switchback streets"),
    ("low_extension", "Low Ward", (87, -46, 1.6), "Patina shop houses, amber windows and dense rear courts"),
    ("east_housing", "Brick Courts", (195, 18, 1.6), "Red brick perimeter housing and protected planted courts"),
    ("foundry", "North Foundry", (160, 160, 1.6), "Sawtooth workshops, chimneys and a freight yard"),
    ("dock", "South Docks", (91, -204, 1.6), "Wharves, cranes, striped sheds and working boats"),
    ("exchange", "East Exchange", (250, -153, 1.6), "Slate and limestone offices around a transit square"),
]

SETS = [
    ("crown", "Crown Terrace", [-88, 54, 6], ["civic", "crown_apartments"], [3, 16]),
    ("annex", "Records Annex", [-55, 13, 6], ["annex", "archive"], [2, 4, 12]),
    ("bridge", "Bell Bridge", [0, 1, 7], ["bridge", "bell"], [1, 5, 13, 16]),
    ("market", "Low Steps Market", [48, -19, 1.6], ["market", "low_homes"], [6, 7, 14, 16]),
    ("listen", "Listening Court", [18, -48, 1.1], ["listen"], [7, 8, 14]),
    ("pumps", "North Pump House", [35, 75, 1.6], ["pump", "headworks"], [9, 10, 11, 14]),
    ("gate", "Dry Stair and Tail Lock", [17, -77, 1.1], ["dry_stair", "tail", "stair"], [1, 11, 13, 14, 15]),
]

# Locations use Sculta's X east, Y north, Z up. GLB points are (x, z, -y).
parts = {}


def material(name):
    return f' | mat("{name}", color={PALETTE[name]})'


def part(name, primitive, surface):
    if name in parts:
        raise ValueError(f"Duplicate object name: {name}")
    parts[name] = primitive + material(surface)


def box(name, size, at, surface, rotation=None):
    rot = f", rot={rotation}" if rotation else ""
    width, depth, height = size
    part(name, f"box({width}, {depth}, {height}, at={at}{rot})", surface)


def row(name, size, at, count, step, surface):
    part(name, f"box({size[0]}, {size[1]}, {size[2]}, at={at})"
               f" | pattern_linear({count}, step={step})", surface)


def cylinder(name, radius, height, at, surface, axis="z"):
    part(name, f"cyl({radius}, {height}, segs=16, axis={axis}, at={at})", surface)


def facade(prefix, x, y, z, w, d, h, surface, windows=5, levels=1):
    """Make a background building, with continuous window strips only on its street face."""
    box(prefix + "_body", (w, d, h), (x, y, z + h / 2), surface)
    box(prefix + "_roof", (w + 0.4, d + 0.4, 0.34), (x, y, z + h + 0.17), "roof")
    for level in range(levels):
        height = h * (level + 1) / (levels + 1) + z
        row(prefix + f"_windows_{level + 1}", (w / windows * 0.55, 0.12, min(2.2, h / 3)),
            (x - w / 2 + w / (2 * windows), y - d / 2 - 0.05, height),
            windows, (round(w / windows, 6), 0, 0), "glass")


def build():
    # The river runs between two banks, north to south.
    box("west_bedrock", (330, 560, 6), (-178, 0, 3), "soil")
    part("east_bank", "box(300,560,1.6,at=(163,0,0.8))"
         " | cut(box(8.5,16,1.2,at=(17.25,-49,1.6)))"
         " | cut(box(3.6,24,1.2,at=(17.25,-80,1.6)))", "paving")
    box("vey_canal", (26, 560, 0.3), (0, 0, 0.15), "water")
    box("west_quay_road", (8, 200, 0.14), (-24, 0, 6.07), "asphalt")
    box("west_cross_street", (74, 7, 0.14), (-65, 1, 6.07), "asphalt")
    box("east_market_road", (7, 200, 0.14), (49, 0, 1.67), "asphalt")
    box("east_cross_street", (48, 7, 0.14), (37, 1, 1.67), "asphalt")
    box("west_promenade", (5, 200, 0.26), (-16, 0, 6.13), "paving")
    box("east_promenade_north", (4.6, 132, 0.26), (15.4, 26, 1.73), "concrete")
    box("east_promenade_south", (2.2, 52, 0.26), (14.1, -66, 1.73), "concrete")
    row("west_embankment_buttresses", (1, 1.6, 5.8), (-12.6, -90, 3.1), 13, (0, 15, 0), "concrete")
    row("west_edge_coping", (0.45, 13.4, 0.56), (-13.5, -91, 6.54), 14, (0, 14, 0), "cream")
    row("east_quay_bollards", (0.28, 0.28, 1.0), (13.9, -83, 2.3), 12, (0, 15, 0), "rust")

    # Crown Terrace is the high-bank skyline, with the municipal balcony over the canal.
    facade("civic_hall", -82, 50, 6, 31, 25, 13, "concrete", 7, 2)
    box("civic_colonnade_roof", (28, 4.2, 0.6), (-82, 35, 11.9), "cream")
    row("civic_colonnade_columns", (0.76, 0.76, 5.6), (-94, 33.5, 8.9), 7, (4, 0, 0), "concrete")
    box("civic_public_square", (39, 18, 0.25), (-81, 24, 6.18), "paving")
    box("civic_command_table", (5.8, 1.4, 1.0), (-31, 11, 6.65), "glass")
    box("civic_command_balcony", (9, 5, 0.3), (-30, 11, 6.18), "cream")
    for index, (x, y, height) in enumerate([(-88, 78, 25), (-63, 77, 20), (-42, 73, 17), (-88, -30, 18), (-70, -46, 16), (-83, -76, 22)], 1):
        building(f"crown_apartments_{index}", x, y, 6, 13, 14, height,
                 ("limestone", "concrete", "sandstone")[index % 3], "tower")

    # Records Annex above grade and the removable-roof archive below grade.
    facade("annex_front", -55, 17, 6, 23, 17, 8, "concrete", 7)
    box("annex_canopy", (7, 4, 0.4), (-55, 7.5, 9.25), "cream")
    box("annex_door", (2.5, 0.14, 3.1), (-55, 8.45, 7.55), "teal")
    box("annex_court", (17, 10, 0.22), (-39, -8, 6.15), "paving")
    box("annex_gates", (5, 0.22, 2.1), (-39, -12, 7.22), "rust")
    box("archive_floor", (16, 13, 0.26), (-55, 14, 1.87), "ink")
    box("archive_rear_wall", (16, 0.34, 3.5), (-55, 20.33, 3.75), "concrete")
    box("archive_east_wall", (0.34, 13, 3.5), (-47.17, 14, 3.75), "paving")
    box("archive_west_wall", (0.34, 13, 3.5), (-62.83, 14, 3.75), "paving")
    for side, x in (("west", -59), ("east", -51)):
        for level, height in enumerate((2.28, 3.00, 3.72, 4.44), 1):
            box(f"archive_{side}_shelf_{level}", (1.03, 7.4, 0.15), (x, 15, height), "roof")
        row(f"archive_{side}_cartons", (0.85, 0.48, 0.50), (x, 12, 3.36), 8, (0, 0.86, 0), "cream")
    box("archive_playback_desk", (2.4, 0.82, 0.84), (-54, 18.1, 2.42), "teal")
    box("archive_sound_reel", (0.74, 0.49, 0.21), (-54, 18.1, 2.94), "amber")
    box("archive_return_reel", (0.59, 0.49, 0.19), (-53.20, 18.1, 2.94), "rust")
    box("archive_handset", (0.29, 0.11, 0.11), (-54.72, 17.92, 2.90), "ink")
    cylinder("archive_sprinkler_line", 0.09, 10, (-53, 15, 5.15), "rust", "y")
    box("archive_wall_grille", (0.17, 0.88, 0.49), (-47.37, 17, 4.65), "ink")

    # Landmark crossing, with a bell tower clear of the central walkway.
    box("bridge_deck", (42, 6.4, 0.55), (0, 1, 6.78), "concrete")
    for index in range(4):
        rise = 0.88 - index * 0.22
        box(f"bridge_west_step_{index + 1}", (0.9, 6.4, rise), (-21.45-index*0.9,1,6.14+rise/2), "concrete")
    for side, y in (("south", -2), ("north", 4)):
        box("bridge_" + side + "_parapet", (42, 0.28, 1.12), (0, y, 7.59), "cream")
    for side, x in (("west", -8.8), ("east", 8.8)):
        box("bridge_" + side + "_pier", (2.3, 4.4, 6.1), (x, 1, 3.46), "basalt")
    for index, (x, y) in enumerate([(-1.65, 5.3), (1.65, 5.3), (-1.65, 8.1), (1.65, 8.1)], 1):
        box(f"bell_tower_post_{index}", (0.65, 0.65, 13.8), (x, y, 13.9), "concrete")
    box("bell_tower_base", (4, 4, 0.65), (0, 6.7, 6.8), "basalt")
    box("bell_tower_crown", (5.6, 4.7, 0.9), (0, 6.7, 20.85), "cream")
    part("bell_bronze", "cone(1.38, 0.55, 1.6, segs=24) | move(0, 6.65, 18.4)", "amber")
    cylinder("bell_clapper", 0.16, 1.42, (0, 6.65, 17.55), "rust")
    box("bell_count_board", (3.1, 0.18, 1.22), (0, 4.95, 11), "ink")
    row("bell_count_lamps", (0.23, 0.16, 0.23), (-1.12, 4.83, 11), 8, (0.32, 0, 0), "amber")
    cylinder("bell_pull_rope", 0.034, 10.4, (0, 5.15, 12.85), "rust")
    box("bell_service_podium", (0.82, 0.46, 1.06), (-1.0, 3.25, 7.58), "teal")
    box("bell_public_speaker", (0.41, 0.48, 0.34), (-1.4, 4.78, 10.15), "ink")
    for step in range(12):
        riser = 5.18 - step * 0.42
        box(f"bridge_market_step_{step + 1:02d}", (0.90, 4.6, riser), (21.4 + step * 0.9, 1, 1.6 + riser / 2), "concrete")

    # The lower bank stays residential beyond the market and across the pump road.
    for index, (x, y, h) in enumerate([(37,-20,5.5),(61,-12,7),(59.8,-31,6),(36,-43,6.5),(61,-62,8),(40,-66,7),(77,-73,8),(61,12,8),(33,44,7),(64,74,8)], 1):
        building(f"low_homes_{index}", x, y, 1.6, 10, 10, h,
                 ("patina", "tile", "mustard", "blue")[index % 4], "rowhouse")
    box("market_trading_floor", (20, 12, 0.18), (43, -8.9, 1.76), "cream")
    for index in range(6):
        x = 35 + 3.2 * index
        box(f"market_counter_{index + 1}", (2.5, 1.2, 0.9), (x, -10, 2.31), "roof")
        box(f"market_awning_{index + 1}", (2.85, 2.5, 0.17), (x, -10.18, 3.77),
            ("patina", "brick", "mustard")[index % 3], (9,0,0))
        for offset in (-0.9, 0, 0.9):
            box(f"market_awning_stripe_{index + 1}_{offset+1:.1f}".replace(".", "_"),
                (0.35, 2.5, 0.045), (x + offset, -10.194, 3.874), "cream", (9,0,0))
        row(f"market_posts_{index + 1}", (0.13, 0.13, 1.96), (x-1.1, -10.35, 2.82), 2, (2.2,0,0), "basalt")
    box("market_nell_hatch", (1.6, 0.15, 2.04), (36, -25.06, 2.68), "rust")

    # A lowered riverside court, where voices reflect off the opposite retaining wall.
    box("listen_floor", (8.5, 16, 0.32), (17.25, -49, 1.06), "concrete")
    box("listen_back_wall", (0.48, 15, 2.45), (21.42, -49, 2.44), "basalt")
    box("listen_bench", (0.86, 4.5, 0.36), (20.68, -49, 1.55), "cream")
    cylinder("listen_speaking_tube", 0.11, 2.1, (20.72,-47.85,2.27), "rust")
    row("listen_high_water_marks", (0.09, 1.1, 0.08), (21.15, -49, 2.3), 5, (0,0,0.24), "amber")

    # Pump house is a working set with a removable cap and separate equipment.
    box("pump_foundation", (17, 18, 0.22), (30, 73, 1.73), "cream")
    box("pump_west_wall", (0.50, 17.5, 6.4), (21.9, 73, 5.04), "concrete")
    box("pump_east_wall", (0.50, 17.5, 6.4), (38.1, 73, 5.04), "concrete")
    box("pump_rear_wall", (16, 0.50, 6.4), (30, 81.45, 5.04), "concrete")
    box("pump_facade_left", (6.6, 0.5, 6.4), (25.4, 64.4, 5.04), "concrete")
    box("pump_facade_right", (6.6, 0.5, 6.4), (34.6, 64.4, 5.04), "concrete")
    box("pump_roof", (17.8, 18.8, 0.46), (30, 73, 8.47), "roof")
    box("pump_control_console", (5.2, 1.3, 1.05), (28.7, 78.5, 2.4), "teal")
    row("pump_console_lamps", (0.26, 0.27, 0.09), (26.7, 78.25, 2.97), 7, (0.6,0,0), "amber")
    box("pump_hold_lever", (0.13,0.16,0.50), (30.7,78.5,3.19), "rust", (17,0,0))
    for index, y in enumerate([68, 72.3, 76.6], 1):
        cylinder(f"pump_impeller_{index}", 1.13, 3.7, (33.8,y,3.20), "teal", "x")
        cylinder(f"pump_flange_{index}", 1.36, 0.3, (32.02,y,3.20), "rust", "x")
    cylinder("pump_manifold", 0.39, 11.6, (36.1,73,4.9), "rust", "y")
    for x, suffix in [(-7.8,"west"),(7.8,"east")]:
        box(f"headworks_{suffix}_pylon", (4,5,10), (x,86,5.15), "concrete")
    box("headworks_header", (22,3,1.5), (0,86,9.8), "cream")
    box("headworks_sluice", (12.6,0.85,3.6), (0,86,2.2), "teal")

    # The tail lock and the concealed lower approach to the dry stair.
    box("tail_pedestrian_deck", (32, 3.55, 0.48), (0,-79,5.95), "basalt")
    box("tail_stair_return", (1.7,6,0.25), (14.65,-82.9,5.94), "concrete")
    box("tail_catwalk_north_rail", (30,0.18,0.86), (0,-77.35,6.61), "cream")
    box("tail_lock_gate", (20, 0.62, 4.1), (0,-80.35,2.36), "teal")
    row("tail_lock_gate_ribs", (0.22,0.21,3.9), (-8.7,-79.98,2.36), 9, (2.15,0,0), "rust")
    box("dry_stair_east_wall", (0.42, 24, 4.9), (19.2,-80,3.45), "concrete")
    box("dry_stair_west_wall", (0.42, 24, 2.32), (15.3,-80,2.14), "basalt")
    box("dry_stair_lower_landing", (3.6, 5.2, 0.25), (17.25,-68.9,1.03), "paving")
    for step in range(17):
        rise = 0.29 * (step + 1)
        box(f"stair_riser_{step+1:02d}", (3.5,0.68,rise), (17.25,-71.15-step*0.68,1.1+rise/2), "concrete")
    box("stair_top_landing", (6.2, 4, 0.35), (17.5,-85.0,5.86), "concrete")
    box("stair_threshold_gate", (3.5, 0.24, 2.32), (17.25,-82.62,5.92), "rust")
    box("stair_red_lamp", (0.22, 0.35, 0.31), (18.9,-82.5,7.14), "amber")
    box("stair_release_handle", (0.42,0.22,0.10), (18.62,-82.43,6.04), "cream")
    add_streets()
    add_districts()
    add_waterfront()
    add_infill()


def window_grid(name, width, height, at, count, dx, floors, dz, surface):
    part(
        name,
        f"box({width},0.13,{height},at={at}) | pattern_linear({count},step=({dx},0,0))"
        f" | pattern_linear({floors},step=(0,0,{dz}))",
        surface,
    )


def building(name, x, y, z, width, depth, height, surface, style):
    """One address with façade, storefront and roof geometry at street scale."""
    front = y - depth / 2
    roof = z + height
    tower = style == "tower"
    floors = max(2, int(height / 3.4))
    bays = max(3, int(width / 3.4))
    bay_width = round(width / bays, 3)
    dx = x - width / 2 + bay_width / 2
    dz = round((height - 3.4) / (floors - 1), 3)
    box(name + "_walls", (width, depth, height), (x, y, z + height / 2), surface)
    box(name + "_plinth", (width + 0.34, depth + 0.34, 0.45), (x, y, z + 0.225), "basalt")
    window_grid(name + "_street_windows", bay_width * (0.63 if tower else 0.51), min(1.7, dz * 0.64),
                (dx, front - 0.074, z + 2.15), bays, bay_width, floors, dz, "glazing")
    side_bays = max(3, int(depth / 3.3))
    side_pitch = round(depth / side_bays, 3)
    side_at = (x + width / 2 + 0.074, y - depth / 2 + side_pitch / 2, z + 2.15)
    part(name + "_side_windows",
         f"box(0.13,{side_pitch*0.55},{min(1.6,dz*0.61)},at={side_at})"
         f" | pattern_linear({side_bays},step=(0,{side_pitch},0)) | pattern_linear({floors},step=(0,0,{dz}))",
         "glass")
    box(name + "_lit_window", (bay_width * 0.44, 0.045, min(1.37, dz * 0.54)),
        (dx + bay_width * (1 if bays < 5 else 3), front - 0.149, z + 2.15 + dz), "lit_glass")
    box(name + "_roof_edge", (width + 0.7, depth + 0.65, 0.44), (x, y, roof + 0.22),
        "limestone" if tower else "roof")
    box(name + "_roof_inset", (width - 1.1, depth - 1.1, 0.19), (x, y, roof + 0.48), "gravel")
    box(name + "_roof_plant", (width * 0.27, depth * 0.27, 1.25),
        (x + width * 0.20, y + depth * 0.22, roof + 0.99), "blue" if tower else "clay")
    if tower:
        row(name + "_pier_fins", (0.32, 0.60, height - 0.7),
            (x - width / 2 + 0.28, front - 0.29, z + height / 2), bays + 1,
            (round((width - 0.56) / bays, 4), 0, 0), "cream")
        box(name + "_penthouse", (width * 0.66, depth * 0.7, 3.1), (x-0.8, y, roof + 2.03), "sandstone")
        box(name + "_penthouse_cap", (width*0.69,depth*0.73,0.34), (x-0.8,y,roof+3.66), "roof")
    else:
        row(name + "_window_sills", (bay_width * 0.61, 0.38, 0.13),
            (dx, front - 0.16, z + 2.15 + dz - min(0.84, dz * 0.33)), bays, (bay_width, 0, 0), "cream")
        box(name + "_shop_band", (width * 0.73, 0.42, 0.65), (x, front - 0.15, z + 3.13),
            "verdigris" if surface in {"brick", "tile", "mustard"} else "brick")
        box(name + "_door", (1.16, 0.24, 2.45), (x, front - 0.083, z + 1.23), "verdigris")
        box(name + "_door_step", (1.72, 0.71, 0.20), (x, front - 0.48, z+0.10), "sandstone")
        if surface in {"brick", "clay", "tile"}:
            row(name + "_balcony_decks",(bay_width*0.73,0.86,0.16),
                (dx,front-0.36,z+2.15+dz-min(0.82,dz*0.32)),bays,(bay_width,0,0),"limestone")
            row(name + "_balcony_fronts",(bay_width*0.65,0.10,0.62),
                (dx,front-0.74,z+2.46+dz-min(0.82,dz*0.32)),bays,(bay_width,0,0),"rail")
        else:
            box(name + "_shop_canopy",(width*0.63,1.15,0.19),(x,front-0.52,z+2.98),
                "mustard" if surface in {"patina","blue"} else "patina",(11,0,0))


def road(name, x, y, length, width, level, east_west=False):
    size = (length, width) if east_west else (width, length)
    box(name, (*size, 0.15), (x, y, level + 0.08), "asphalt")
    for sign in (-1, 1):
        off = sign * (width / 2 + 0.9)
        curb_size = (length, 1.8) if east_west else (1.8, length)
        curb_at = (x, y + off) if east_west else (x + off, y)
        box(f"{name}_walk_{sign+1}", (*curb_size, 0.24), (*curb_at, level + 0.12), "sandstone")
    num_dashes = max(2, int(length / 9))
    at = (x - length / 2 + 5, y) if east_west else (x, y - length / 2 + 5)
    row(name + "_markings", (3.0, 0.14, 0.03) if east_west else (0.14, 3.0, 0.03),
        (*at, level + 0.163), num_dashes, (9, 0, 0) if east_west else (0, 9, 0), "paint")


def add_streets():
    for prefix, level, xs in [
        ("west", 6, (-304,-222,-141,-24)),
        ("east", 1.6, (49,114,182,255,296)),
    ]:
        for index, x in enumerate(xs, 1):
            if x == -222:
                road("west_station_approach", x, -42, 448, 8, level)
                road("west_station_service_road", x, 251, 32, 7, level)
            else:
                road(f"{prefix}_avenue_{index}", x, 0, 532, 8 if index < 4 else 7, level)
    for index, y in enumerate((-240,-171,-101,1,91,157,235), 1):
        if y == 1:
            road("west_cross_garden_east", -123.5, y, 200, 6.5, 6, True)
            road("west_cross_garden_west", -321, y, 34, 6.5, 6, True)
        else:
            road(f"west_cross_{index}", -178, y, 309, 8 if index in (2,6) else 6.5, 6, True)
        road(f"east_cross_{index}", 161, y, 287, 8 if index in (2,6) else 6.5, 1.6, True)
    # Diagonally parked compact city vehicles, tucked off the travel lane.
    for index, (x, y, z) in enumerate([
        (-127,11,6.12),(-140,-34,6.16),(-300,28,6.16),(-221,169,6.16),
        (-141,-136,6.16),(-215,154,6.16),(-95,154,6.16),(42,12,1.76),
        (62,-96,1.76),(117,26,1.76),(177,-89,1.76),(251,-150,1.76),
        (120,162,1.76),(150,161,1.76),(104,-206,1.76),(200,-238,1.76),
    ],1):
        hue = ("brick", "patina", "mustard", "blue", "cream")[index % 5]
        box(f"street_car_{index}_body", (1.8,4.2,0.72), (x,y,z+0.57), hue)
        box(f"street_car_{index}_cab", (1.5,2.02,0.58), (x,y+0.22,z+1.18), "glass")
        for offset in (-1.15,1.15):
            cylinder(f"street_car_{index}_axle_{offset+2:.2f}".replace(".", "_"),
                     0.33, 1.87, (x,y+offset,z+0.33), "ink", "x")


def trees(name, points, level):
    for index, (x, y) in enumerate(points, 1):
        h = 4.6 + (index % 3) * 0.65
        cylinder(f"{name}_{index}_trunk", 0.19, h*0.66, (x,y,level+h*0.33), "rail")
        part(f"{name}_{index}_crown",
             f"sphere(1, segs=8, rings=6) | scale({h*0.40},{h*0.37},{h*0.56}) | move({x},{y},{level+h*0.88})",
             ("foliage","hedge","ochre_leaf")[index % 3])


def courtyard_block(name, x, y, z, surface, height):
    box(name + "_court", (48, 44, 0.21), (x,y,z+0.105), "gravel")
    box(name + "_court_green", (13, 16, 0.16), (x,y+2,z+0.28), "lawn")
    box(name + "_court_path", (2.8, 32, 0.18), (x,y,z+0.33), "limestone")
    building(name + "_south", x-10, y-16, z+0.2, 22, 9, height, surface, "rowhouse")
    building(name + "_southeast", x+14.5, y-16, z+0.2, 15, 9, height-2.1, "tile", "rowhouse")
    building(name + "_west", x-18.5, y+5, z+0.2, 8.5, 26, height-0.8, surface, "rowhouse")
    building(name + "_east", x+18.5, y+5, z+0.2, 8.5, 26, height+0.8, "brick", "rowhouse")
    building(name + "_north", x, y+17.5, z+0.2, 28, 8.5, height-1.3, surface, "rowhouse")
    trees(name + "_court_tree", [(x-7,y-3),(x+6,y+6)], z+0.33)


def add_districts():
    # Upper Crown: staggered towers behind civic buildings; Lantern Row: fine street grain.
    box("crown_extension_terrace", (101,50,0.48), (-78,195,6.24), "paving")
    for index, (x,y,w,h) in enumerate([(-112,192,22,38),(-82,193,25,50),(-49,193,20,32),
                                      (-121,122,16,26),(-87,128,19,34),(-45,126,18,29),
                                      (-313,206,17,28),(-274,208,19,29)],1):
        building(f"crown_extension_tower_{index}", x, y, 6.5, w, 19, h,
                 ("limestone","concrete","sandstone")[index%3], "tower")
    trees("crown_extension_square_tree", [(-121,173),(-103,173),(-85,173),(-66,173),(-50,173)],6.48)
    for index, y in enumerate((-64,-33,22,54,71),1):
        for column, x in enumerate((-202,-181,-158,-118),1):
            color = ("mustard","brick","patina","tile","blue")[(index+column)%5]
            building(f"lantern_house_{index}_{column}", x,y,6, 15 + column%3,13,
                     9.6 + ((index*3+column*2)%6)*1.29,color,"rowhouse")
    courtyard_block("lantern_west_court", -179, -128, 6, "sandstone", 11)
    trees("lantern_walk_tree",[(-208,-10),(-186,-10),(-161,-10),(-124,-10),(-117,33)],6)

    # A garden with well-defined edges and visible park amenities.
    box("west_garden_lawn",(66,110,0.28),(-262,26,6.14),"lawn")
    box("west_garden_axis_walk",(6,105,0.17),(-261,26,6.36),"limestone")
    box("west_garden_crosswalk",(65,6,0.17),(-262,25,6.36),"limestone")
    cylinder("west_garden_pool_rim",10.7,0.36,(-273,49,6.48),"limestone")
    cylinder("west_garden_pool",9.8,0.14,(-273,49,6.72),"basin_water")
    for index,(x,y) in enumerate([(-285,0),(-242,0),(-243,58),(-285,65)],1):
        cylinder(f"west_garden_pavilion_{index}_base",3.55,0.27,(x,y,6.45),"cream")
        for dx,dy in ((-1.8,-1.8),(1.8,-1.8),(-1.8,1.8),(1.8,1.8)):
            box(f"west_garden_pavilion_{index}_post_{dx+2:.1f}_{dy+2:.1f}".replace(".","_"),
                (0.32,0.32,2.86),(x+dx,y+dy,8),"limestone")
        part(f"west_garden_pavilion_{index}_roof",
             f"cone(3.55,0.54,2, segs=8) | move({x},{y},10.2)","verdigris")
    trees("west_garden_tree", [(-293,-19+i*11) for i in range(9)] +
          [(-234,-19+i*11) for i in range(9)] + [(-276,12),(-251,11),(-273,72)],6.28)

    # High-bank terminus, rail bed and terraced housing at the south edge.
    box("station_concourse",(49,25,0.35),(-207,192,6.19),"sandstone")
    box("station_train_hall",(43,16,9),(-211,203,10.53),"brick")
    box("station_clock_tower",(7.1,7.1,19),(-233,196,15.52),"limestone")
    cylinder("station_clock_face",2.2,0.19,(-233,192.39,22.2),"cream","y")
    box("station_clock_hand",(0.16,0.12,1.35),(-233,192.24,22.39),"ink",(0,23,0))
    row("station_hall_windows",(2.35,0.24,4.4),(-229,194.93,11.2),9,(4.5,0,0),"glazing")
    row("station_roof_ribs",(0.46,18.7,0.66),(-231,203,15.34),11,(4,0,0),"patina")
    box("station_roof_panel",(43.7,18.4,0.47),(-211,203,15.33),"verdigris")
    for index in range(3):
        y = 216 + index * 5.3
        box(f"station_platform_{index}",(116,2.3,0.25),(-249,y,6.25),"paving")
        for offset in (-0.75,0.75):
            box(f"station_rail_{index}_{offset+1:.2f}".replace(".","_"),
                (119,0.14,0.18),(-246,y+offset,6.43),"rail")
    for index, (x,y) in enumerate([(-91,-111),(-192,-156),(-238,-163),(-193,-218),(-250,-221)],1):
        for column in range(4):
            building(f"cistern_row_{index}_{column}",x-17+column*11.7,y,6,9.3,13,
                     8.1+((index+column)%3)*1.7,("sandstone","mustard","tile")[column%3],"rowhouse")
    box("cistern_green",(52,42,0.32),(-92,-199,6.16),"lawn")
    cylinder("cistern_tower_shaft",3.8,15,(-91,-200,13.65),"brick")
    cylinder("cistern_tower_tank",7.8,7.3,(-91,-200,24.7),"verdigris")
    cylinder("cistern_tower_coping",8.3,0.70,(-91,-200,28.46),"limestone")
    trees("cistern_green_tree",[(-112,-187),(-103,-216),(-80,-182),(-74,-210)],6.32)

    # Lower neighborhoods and the more contemporary exchange district.
    for index, (x,y,c,h) in enumerate([(84,-44,"patina",11),(87,40,"tile",12),
        (149,-48,"brick",15),(151,46,"clay",15),(218,48,"tile",16),(218,-39,"brick",17),
        (275,48,"clay",15),(274,-39,"sandstone",13),(149,-126,"tile",13),
        (149,119,"brick",14),(216,116,"tile",13),(274,116,"sandstone",14)],1):
        name = "low_extension" if index <= 2 else "east_housing"
        if index <= 2:
            x += 4.0
        courtyard_block(f"{name}_{index}", x, y, 1.6,c,h)
    for index,(x,y,w,h) in enumerate([(210,-139,22,26),(241,-135,18,36),(274,-139,21,28),
        (210,-197,21,31),(242,-210,21,25),(276,-202,22,20),(269,-237,20,16)],1):
        building(f"exchange_tower_{index}",x,y,1.6,w,21,h,
                 ("blue","limestone","concrete")[index%3],"tower")
    box("exchange_transit_square",(41,26,0.36),(232,-166,1.85),"limestone")
    box("exchange_station_canopy",(29,6,0.44),(230,-163,5.76),"patina")
    row("exchange_station_columns",(0.40,0.40,3.85),(217,-165,3.75),8,(3.65,0,0),"ink")
    trees("exchange_plaza_tree",[(213,-174),(221,-174),(229,-174),(237,-174),(245,-174)],2.03)

    # Foundry sheds have angled sawtooth roofs, clerestories and rail access.
    box("foundry_freight_apron",(91,79,0.24),(157,196,1.75),"paving")
    for index,(x,y) in enumerate([(91,192),(124,191),(158,198),(201,207),(241,204),(280,207)],1):
        box(f"foundry_shed_{index}_walls",(24,28,6.4),(x,y,4.91),"brick" if index%2 else "blue")
        row(f"foundry_shed_{index}_garage_doors",(4.2,0.18,4.55),(x-7.6,y-14.09,4.03),3,(7.6,0,0),"verdigris")
        for rib in range(4):
            rx = x-8.9+rib*6
            box(f"foundry_shed_{index}_roof_{rib}",(6.4,28.9,0.41),(rx,y,9.02),
                "patina" if index%2 else "roof",(0,-18,0))
            box(f"foundry_shed_{index}_clerestory_{rib}",(0.18,28.2,1.20),(rx-2.86,y,8.83),"glazing")
    for index, x in enumerate((116,126,135),1):
        cylinder(f"foundry_chimney_{index}",1.44,22+index*3,(x,222,1.6+(22+index*3)/2),"brick")
        cylinder(f"foundry_chimney_{index}_band",1.53,1.0,(x,222,22+index*3),"cream")
    for index in range(4):
        box(f"foundry_freight_container_{index}",(3.2,8.4,2.58),(128+4.3*index,175,2.98),
            ("teal","brick","mustard","blue")[index])


def add_waterfront():
    # Tie the film sets into the citywide promenade, then cross the canal twice more.
    for side, x, level, surface in [("west",-16,6,"cream"),("east",15.4,1.6,"sandstone")]:
        for direction, y in [("north",188),("south",-188)]:
            box(f"{side}_quay_{direction}",(5.1,176,0.31),(x,y,level+0.155),surface)
            row(f"{side}_quay_{direction}_lights",(0.16,0.18,3.3),(x,y-80,level+1.75),9,(0,20,0),"ink")
            row(f"{side}_quay_{direction}_lanterns",(0.36,0.42,0.32),(x,y-80,level+3.39),9,(0,20,0),"amber")
    for prefix, y, hue in [("north_viaduct",157,"brick"),("south_lift_bridge",-171,"verdigris")]:
        box(f"{prefix}_deck",(46,8,0.49),(0,y,6.02),"basalt")
        for yy in (y-4.1,y+4.1):
            side = "north" if yy>y else "south"
            box(f"{prefix}_{side}_rail",(45,0.22,0.93),(0,yy,6.69),"limestone")
        for xx in (-9,9):
            side = "east" if xx>0 else "west"
            box(f"{prefix}_{side}_pier",(2.9,5.4,5.64),(xx,y,3.08),hue)
        for index in range(20):
            top = 6.265-(index+1)*0.225
            box(f"{prefix}_east_ramp_{index+1:02d}",(1.18,7.6,top-1.6),
                (23.6+index*1.18,y,1.6+(top-1.6)/2),"paving")
        # Separate gate nodes stage open and closed states for the transfer sequence.
        box(prefix+"_transfer_gate",(0.18,7.45,0.15),(46.7,y,2.86),"cream")
        row(prefix+"_gate_post",(0.36,0.36,1.6),(46.7,y-3.72,2.42),2,(0,7.44,0),"rust")
        box(prefix+"_guard_booth",(2.7,2.45,2.55),(45.1,y+6.05,2.93),"paving")
        box(prefix+"_guard_glazing",(2.14,0.15,1.0),(45.1,y+4.79,3.53),"glazing")
        box(prefix+"_guard_roof",(3.15,2.95,0.25),(45.1,y+6.05,4.32),"patina")
        if prefix == "south_lift_bridge":
            for x in (-10,10):
                for yy in (y-4.75,y+4.75):
                    label = f"{x+11}_{yy-y+5:.2f}".replace(".","_")
                    box(f"{prefix}_tower_{label}",(1.4,1.4,11.6),(x,yy,11.99),"patina")
            box(prefix+"_header",(23,12.4,0.82),(0,y,17.36),"verdigris")
    # River texture is geometry, so the color stays available to the film renderer.
    for index, (x,y,length) in enumerate([(-7,-241,28),(4,-204,24),(-2,-145,19),
         (6,-53,31),(-8,27,20),(3,53,16),(-5,113,31),(4,190,18),(-8,229,20),(3,261,22)],1):
        box(f"canal_current_{index}",(0.38,length,0.015),(x,y,0.308),"quay_water")

    # South Docks: shoreline paths, covered sheds, cranes, bollards, and boats.
    box("dock_main_apron",(80,76,0.26),(56,-216,1.76),"paving")
    for index in range(3):
        y = -248+index*22
        box(f"dock_jetty_{index}",(13.3,3.6,0.48),(11.7,y,1.61),"sandstone")
        row(f"dock_bollards_{index}",(0.32,0.32,0.64),(6.6,y,2.2),4,(2,0,0),"rust")
        x = (32,72,88)[index]
        building(f"dock_shed_{index}",x,y-6,1.85,19,12,5.8,
                 ("blue","tile","patina")[index],"rowhouse")
    for index,(x,y) in enumerate([(19,-226),(20,-205)],1):
        box(f"dock_crane_{index}_plinth",(5.3,5.7,0.7),(x,y,2.0),"basalt")
        box(f"dock_crane_{index}_mast",(0.72,0.80,11.3),(x,y,7.88),"mustard")
        box(f"dock_crane_{index}_jib",(17,0.64,0.64),(x-5,y,13.37),"mustard")
        box(f"dock_crane_{index}_brace",(10.1,0.34,0.36),(x-3.7,y,11.68),"brick",(0,22,0))
        box(f"dock_crane_{index}_cable",(0.08,0.08,4.1),(x-12,y,11.22),"ink")
    for index,(x,y,surface) in enumerate([(4.2,-241,"brick"),(3.1,-219,"verdigris"),(3.5,-197,"blue")],1):
        outline = [(x-1.7,y-6),(x+1.6,y-6),(x+1.6,y+4.3),(x,y+7),(x-1.7,y+4.3)]
        part(f"dock_boat_{index}_hull",f"extrude2d({outline},0.33,1.13)",surface)
        box(f"dock_boat_{index}_wheelhouse",(2.5,2.6,1.32),(x,y-2,1.79),"cream")
        box(f"dock_boat_{index}_top",(2.85,2.9,0.21),(x,y-2,2.55),"roof")


def add_infill():
    # Lay out smaller parcels between the landmark lots. Setbacks differ between
    # the street walls, parks, station approaches, and industrial frontage.
    streets = [
        ("station_steps", (-287,-269,-251), (117,140), 6, (13,14), 11,
         ("limestone","tile","brick")),
        ("station_back_lanes", (-195,-178,-160), (109,133), 6, (12,15), 11,
         ("mustard","brick","blue")),
        ("garden_west", (-327,-316), (-66,-24,19,63,106,145,247), 6, (8.6,13), 8,
         ("sandstone","patina","tile")),
        ("garden_south", (-289,-272,-255,-238), (-72,-48), 6, (13,13), 9,
         ("tile","limestone","verdigris")),
        ("cistern_west", (-286,-269,-252,-235), (-127,-192), 6, (13,13), 9,
         ("brick","mustard","cream")),
        ("cistern_south_edge", (-206,-187,-167,-147,-126,-107,-85,-66), (-258,), 6, (14,13), 9,
         ("tile","blue","mustard")),
        ("crown_south_terrace", (-116,-98,-79,-61,-42), (-126,-152), 6, (12.4,14), 14,
         ("concrete","limestone","sandstone")),
        ("quayside_chambers", (-42,-63,-85), (-62,), 6, (12,11), 11,
         ("limestone","sandstone","patina")),
        ("pumphouse_approach", (27,67,86,99), (119,), 1.6, (12,12), 8,
         ("tile","blue","patina")),
        ("canal_houses", (27,), (26,), 1.6, (10,12), 8,
         ("patina","mustard","tile")),
        ("south_quay_houses", (29,65,83,99), (-129,-151), 1.6, (11.5,12), 7.6,
         ("patina","brick","mustard")),
        ("dock_workers_row", (67,85,101,128,146,165), (-254,), 1.6, (11,14), 8,
         ("tile","mustard","blue")),
        ("exchange_west_row", (130,147,165), (-190,-218), 1.6, (13,15), 12,
         ("patina","brick","sandstone")),
    ]
    for name, xs, ys, level, (width,depth), minimum, hues in streets:
        for iy, y in enumerate(ys):
            for ix, x in enumerate(xs):
                height = minimum + ((ix*3 + iy*5) % 4) * 1.46
                building(f"infill_{name}_{iy+1}_{ix+1}",x,y,level,width,depth,height,
                         hues[(ix+iy)%len(hues)],"rowhouse")

    # Shared street furniture at crossings and civic stops.
    for index, (x,y,z) in enumerate([
        (-64,-7,6),(-100,10,6),(-135,79,6),(-208,147,6),(-243,106,6),
        (-305,-103,6),(-159,-164,6),(-120,-232,6),(44,-15,1.6),(54,13,1.6),
        (103,82,1.6),(127,169,1.6),(177,-161,1.6),(207,-177,1.6),(250,-228,1.6),
    ],1):
        cylinder(f"street_lantern_{index}_pole",0.12,4.1,(x,y,z+2.07),"ink")
        box(f"street_lantern_{index}_arm",(1.32,0.22,0.2),(x+0.55,y,z+4.08),"verdigris")
        box(f"street_lantern_{index}_fixture",(0.51,0.37,0.22),(x+1.09,y,z+3.99),"amber")
    for index, y in enumerate((-231,-130,149,228),1):
        for x, level, label in [(-24,6,"west"),(49,1.6,"east")]:
            row(f"{label}_zebra_{index}", (7.3,0.36,0.026), (x,y-1.2,level+0.166),
                7,(0,0.4,0),"paint")


def pipe(names):
    return 'units("m")\n\n' + "\n".join(f"{name} = {parts[name]}" for name in names) + "\n"


def export(source, target, *options):
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Node.js is required to run the bundled Sculta CLI.")
    result = subprocess.run(
        [node, str(CLI), "eval", "--strict", "--scene", *options, str(source)],
        text=True, capture_output=True,
    )
    if result.returncode:
        raise RuntimeError(result.stderr + result.stdout)
    print(f"{target}: {result.stdout.splitlines()[0]}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources-only", action="store_true")
    args = parser.parse_args()
    build()
    source = HERE / "vey-cut.sculta"
    main_names = [n for n in parts if not n.startswith("archive_")]
    source.write_text(pipe(main_names), encoding="utf-8")
    manifest = {
        "name": "Vey Cut", "units": "m", "axes": "GLB right-handed, Y-up; east +X, north -Z",
        "footprint": [CITY_BOUNDS[1]-CITY_BOUNDS[0], CITY_BOUNDS[3]-CITY_BOUNDS[2]],
        "city_model": "vey-cut.glb",
        "districts": [
            {"id": id_, "name": name, "anchor": [x,z,-y], "description": description}
            for id_, name, (x,y,z), description in DISTRICTS
        ],
        "sets": [
            {"id": id_, "name": name, "anchor": [x, z, -y], "prefixes": prefixes, "scenes": scenes}
            for id_, name, (x, y, z), prefixes, scenes in SETS
        ],
        "interior_sets": {
            "archive": "records-archive.glb", "pumps": "pump-interior.glb",
            "notes": "Both interiors use the same world-space coordinates as the exterior.",
        },
    }
    (HERE / "city-plan.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    if args.sources_only:
        return
    export(source, "city", "--out", str(HERE / "vey-cut.glb"),
           "--render", str(HERE / "vey-cut-iso.png"), "--view", "iso", "--size", "1800",
           "--draw", str(HERE / "vey-cut-blueprint.svg"))
    export(source, "city plan", "--render", str(HERE / "vey-cut-top.png"), "--view", "top", "--size", "1600")
    with tempfile.TemporaryDirectory() as tmp:
        for name, prefix, excluded in [
            ("records-archive", "archive_", set()),
            ("pump-interior", "pump_", {"pump_roof", "pump_facade_left", "pump_facade_right"}),
        ]:
            source_set = Path(tmp) / f"{name}.sculta"
            source_set.write_text(pipe(n for n in parts if n.startswith(prefix) and n not in excluded), encoding="utf-8")
            export(source_set, name, "--out", str(HERE / f"{name}.glb"),
                   "--render", str(HERE / f"{name}.png"), "--view", "iso", "--size", "800")
        # Reframe native geometry without a 560 m terrain slab in the detail renders.
        box("detail_bell_west_ground",(92,200,6),(-59,0,3),"soil")
        part("detail_bell_east_ground", "box(88,200,1.6,at=(57,0,0.8))"
             " | cut(box(8.5,16,1.2,at=(17.25,-49,1.6)))"
             " | cut(box(3.6,24,1.2,at=(17.25,-80,1.6)))", "paving")
        box("detail_bell_water",(26,200,0.3),(0,0,0.15),"water")
        box("detail_dock_land",(103,100,1.6),(64.5,-224,0.8),"paving")
        box("detail_dock_water",(26,100,0.3),(0,-224,0.15),"water")
        for name, prefixes in [
            ("bell-quarter",("detail_bell","civic_", "crown_apartments_", "annex_", "bridge_", "bell_",
                             "market_", "low_homes_", "listen_", "pump_", "headworks_", "tail_",
                             "dry_stair_", "stair_", "west_quay_road", "west_cross_street",
                             "west_promenade", "east_promenade", "east_cross_street", "east_market_road",
                             "west_embankment_", "west_edge_coping", "east_quay_bollards")),
            ("south-docks",("detail_dock","dock_")),
        ]:
            detail = Path(tmp) / f"{name}.sculta"
            detail.write_text(pipe(n for n in parts if n.startswith(prefixes)), encoding="utf-8")
            export(detail, name, "--render", str(HERE / f"{name}.png"), "--view", "iso", "--size", "1200")


if __name__ == "__main__":
    main()
