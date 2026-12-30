# Generation source analysis

This is the Part A inventory of production code before rotation. It records reusable techniques and what to inspect in later work. The three retained directories are listed first. Delivered media and candidate evidence remain available for playback and comparison. The source inventory below binds this analysis to the files inspected.

| Video and source | Code treatment and lesson | Source disposition |
| --- | --- | --- |
| 19 · `rose-bowl-hack-neu-v2` | Broadcast monitor, drafting crew, halftime instruction sheet, grandstand and beaver are distinct Canvas entities. The routed blueprint-to-seat handoff makes the prank causal, then the purple and gold reveal resolves the setup. Worth checking blueprint reading time and phone-overlay margins. | Keep Neu v2. |
| 20 · `emperor-norton-money` | A blue letter enters a newspaper, a stepped chart shows claim and response, and the same note transfers into a merchant panel. The cyan masthead, hard offsets, flat color and wider staging carry the Neu style through explanation and payoff. | Keep the current project and styling candidate. |
| 10 · `free-lounge-meals-300-fresh` | The ticket anchors setup, daily routine, and refund. The cloche opens on the buffet cue, the year grid accumulates visits, and the terminal acknowledges the same pass. The count matrix has enough independent use to promote as a Min component. | Keep Antigravity’s `render-soqx6j61/candidate.mp4` and its source. |
| 00 · Bank for One Dollar | The diary identifies Tall Tale 3D and the delivered files. No dedicated story source was found under the first-party engines. | Delivery only. |
| 01 · `junk-mail-check` | A bespoke check and vault carry six Min shots. Annotated macro, ATM handoff, ledger and a check-shaped loop keep the artifact legible across cuts. Verify that each panel adds a new event. | Retire. |
| 02 · `google-domain` | Legacy HTML, composed motion-graphics timeline, and JSON edit drive a browser sale/ownership story. The 16:9 stage needed vertical compositing and an overlay. Keep salient ownership-duration evidence in a native vertical frame in future builds. | Retire. |
| 03 · `shed-at-dulwich` | Legacy character action and a leaderboard run together in the Canvas. The rank progression gives the character scenes a clear metric. Verify the ordering of character action and rank changes. | Retire. |
| 04 · `reg-spiers-crate` | Story-specific blueprint HTML and render script stage a single crate mechanism and inverted orientation. Callout clearance at vertical extremes is the regression to carry forward. | Retire. |
| 05 · `roblox-pizza-trap` | Bespoke pizza box, toaster, driver, cable and dumpster carry the cause-and-effect chain. Keep continuous trajectories readable when switching from the wide setup to inserts. | Retire. |
| 06 · `vulcan-ussr-bridge` | Illustrated Min stages use river bridge, Moscow envelope and grant check instead of relying entirely on cards. Preserve the geography when cutting from the bridge to the letter. | Retire. |
| 07 · `mandel-lottery-14` | Ticket, printer and rulebook entities link the rule to repeated production. Separate the legal condition from the volume of tickets in the visual hierarchy. | Retire. |
| 08 · `traffic-jam-99-phones` | Wagon and phones establish the physical cause. Route and street layers show a separate traffic response. The map should distinguish the reported condition from the actual street. | Retire. |
| 09 · `aairpass-unlimited` | A persistent golden pass carries a purchase-to-use-to-revocation arc across six Neu shots. Preserve its recognizable shape while changing its status. | Retire. |
| 10 · `free-lounge-meals-300` | The original version draws a China Eastern pass and a stylized VIP buffet as separate entities. The refresh extends object continuity into the refund and gives repetition a separate visual state. | Retire original source. |
| 11 · `zoning-board-finger` | Permit schematic and custom statue connect administrative rejection to the payoff. The direction and height of the object read from the blueprint rather than a KPI alone. | Retire. |
| 12 · `million-dollar-homepage` | The browser mosaic, tuition panel, price grid, and auction use the cool Swiss dashboard language. Adopt its hierarchy and material treatment for future unrelated Min scenes. | Retire original source. |
| 12 · `million-dollar-homepage-fresh` | A separate storyboard uses $1 pixel transfer, an expanding mosaic, and auction. The later visual pass restores layered Swiss surfaces and timed evidence. Keep the exact pending capture for eventual playback. | Retire revised source. |
| 13 · `capn-crunch-hack` | A cereal whistle entity and signal panels show the historical explanation visually. The code illustrates why spoken numbers need verified word anchors and dark palette cards need their own contrast checks. | Retire. |
| 14 · `farmer-shrunk-france` | A custom tractor, border stone and changing boundary map connect the physical movement to the disputed line. Use local shot time for reveals and keep the headline clear of the stage rule. | Retire. |
| 15 · `invisible-sculpture` | Pedestal, gavel and certificate make an absent object into visible evidence. Keep the auction state in the same visual vocabulary as the object’s proof of ownership. | Retire. |
| 16 · `conch-republic-war` | Flag, roadblock, bread and aid check divide the satire into setting, declaration and resolution. Maintain the route geography when the roadblock changes. | Retire. |
| 17 · `press-your-luck-hack` | The game board shows changing states and the VCR analyzer explains the fixed pattern. This remains a Gateway regression reference for camera staging and repeated narrow panels. | Retire. |
| 18 · `lottery-rolldown-loophole` | Rule brochure, heatmap, bulk purchase charts and an audit binder separate the mechanism from the legal resolution. Keep the before/after rule comparison legible without the narration. | Retire. |
| 19 · `rose-bowl-hack` | Original broadcast hook and stadium/beaver payoff bracket a drafting and instruction sequence. The retained v2 expands the routing and sharpens transition and caption evidence. | Retire original source. |

Two local experiments also had authored source. The hybrid `shed-at-dulwich-v3` is a six-scene HTML timeline with custom audio mix, caption paging, and spring motion. Its QA exposed a word-timing JSON shape mismatch. The Lemo `films/google-domain` uses narration durations to assemble six DOM scenes and an authored audio mix. The useful comparison is how it ties dwell time to speech. Retire the authored entrypoints and mixers for both experiments. Shared vendor runtimes, the engine demos, library showcases, and generic style examples are reusable tooling and fixtures.

## Initial source inventory

```json
[
  {
    "project": "minimalism-engine/farmer-shrunk-france",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "b7f7be8377c4b4c7a52c8cc557a8485ff284e9eef7566a4c3622f56382bf9431",
      "story.js": "efe1af6d053af5ccb9b0415bc7ac94834e1992967957fab4b8e6f016ad42a993"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_Obstacle",
      "S03_MovedStone",
      "S04_Historians",
      "S05_Mayors",
      "S06_LoopExit"
    ],
    "local_entities": [
      "borderStone",
      "tractorSilhouette",
      "borderShiftMap"
    ],
    "source_lines": 651
  },
  {
    "project": "minimalism-engine/free-lounge-meals-300",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "d36176d309fcc67bc4a2f1502ddbaa90480ebaefd3c792cb6acd99c7a9bb59de",
      "story.js": "f23680ebca8617994e6f666c60935d8b0f84088961928fd3aa9f7212777ccba7"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06"
    ],
    "local_entities": [
      "chinaEasternTicket",
      "vipLoungeBuffet"
    ],
    "source_lines": 552
  },
  {
    "project": "minimalism-engine/free-lounge-meals-300-fresh",
    "disposition": "keep",
    "source_sha256": {
      "index.html": "d36176d309fcc67bc4a2f1502ddbaa90480ebaefd3c792cb6acd99c7a9bb59de",
      "story.js": "6a0f0c4440802c7c037a02d5b9171a2d5e61453acfdeea113f7b814b7630a703"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06"
    ],
    "local_entities": [],
    "source_lines": 605
  },
  {
    "project": "minimalism-engine/junk-mail-check",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "650715a0075aab17ea9602c617c900757bc9c5550105078b79faa2698c11b182",
      "story.js": "4cfa16fcc3669aff05d340197bd0f804210e063825d31cb2ebdf670174311be5"
    },
    "shot_ids": [
      "S01_HookCheck",
      "S02_FakePromoCheck",
      "S03_ATMJoke",
      "S04_BankCleared",
      "S05_WrittenPromise",
      "S06_LoopExit"
    ],
    "local_entities": [
      "junkMailCheck",
      "safeDepositVault"
    ],
    "source_lines": 385
  },
  {
    "project": "minimalism-engine/lottery-rolldown-loophole",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "7ed222438b4f1dbcb8f73c4ee7ff91056a47924d1d80c0d7183f3ccbd9a0edba",
      "story.js": "057b0d865c3f7dc2a26ccd0c915a3b695423893aebf92fe38bea1d7e4a16a7fe"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_ThreeMinutes",
      "S03_RolldownMechanism",
      "S04_BulkGuaranteed",
      "S05_AuditorsCleared",
      "S06_LoopExit"
    ],
    "local_entities": [
      "lotterySlipMatrix",
      "auditInspectionBinder"
    ],
    "source_lines": 526
  },
  {
    "project": "minimalism-engine/million-dollar-homepage",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "3521b3e31073e4068b928ef82fe361460f5804d75071649b73a8e5ad4ccffad8",
      "story.js": "ca8b106e3f31a262de122384a286b544d4c68a3d982cd42aa05991e423358771"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_Problem",
      "S03_GridLaunch",
      "S04_ViralRush",
      "S05_AuctionClimax",
      "S06_LoopExit"
    ],
    "local_entities": [
      "pixelGridBrowser"
    ],
    "source_lines": 464
  },
  {
    "project": "minimalism-engine/million-dollar-homepage-fresh",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "fe9d229e28f5381cbbcbf19119be7ae7190424dd82a3c1c6efd2df880b44c847",
      "story.js": "b47356994cbb6513fe6241b4cf199227bb8b2fa06d401312bf48e3d6e7b11273"
    },
    "shot_ids": [
      "S01_PixelValue",
      "S02_Tuition",
      "S03_PriceOfAPixel",
      "S04_Billboard",
      "S05_LastPixels",
      "S06_BlankWebpage"
    ],
    "local_entities": [],
    "source_lines": 263
  },
  {
    "project": "minimalism-engine/press-your-luck-hack",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "cc4f990aa1f33b84484cc387a40a31edb2b5fe22dd8e4bb59daaddd95e26a53f",
      "story.js": "c4d88868caed93f13b3af890e105ee7c41575d0f5969b435161655af4d18aa76"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_NotRandom",
      "S03_VCRFreeze",
      "S04_SpinsStreak",
      "S05_Payout",
      "S06_LoopExit"
    ],
    "local_entities": [
      "pressYourLuckBoard",
      "vcrAnalyzer"
    ],
    "source_lines": 402
  },
  {
    "project": "minimalism-engine/roblox-pizza-trap",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "e3a3d3231cb2034109ac3a5cccbd238311db78a766c1f7ec98ce4a6d3bca49b6",
      "story.js": "fbca7eafcf0a4914a8df4912147f59a0da6a7fa14191097d8735bbf00bb6f6a4"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06",
      "S07"
    ],
    "local_entities": [
      "pizzaBox",
      "giantToaster",
      "giantDriver",
      "powerCord",
      "dumpster"
    ],
    "source_lines": 639
  },
  {
    "project": "minimalism-engine/vulcan-ussr-bridge",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "ddc2ceee1885edd020194de8a6bc4937bb0317c513e282e95c7a9eea6cf366ab",
      "story.js": "fdc798e6cc35f0c71bc621e4b14097a28d3cdfe1082602df9ef3fc4fb08ca51e"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06",
      "S07"
    ],
    "local_entities": [
      "riverBridge",
      "moscowEnvelope",
      "grantCheck"
    ],
    "source_lines": 612
  },
  {
    "project": "minimalism-engine/zoning-board-finger",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "fb45538bf0316251a01aee7474aebb314f47e68b67034cabec85c9ccbc4fc346",
      "story.js": "db7049c7f43c2be950d5963d46fa9564e20c4d0beb33818338ace0438c8d3953"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06"
    ],
    "local_entities": [
      "woodenFingerStatue",
      "zoningPermit"
    ],
    "source_lines": 593
  },
  {
    "project": "neubrutalism-engine/aairpass-unlimited",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "029c076ffd530224173dade7964083051ddd980775578f80bd5ea895ba44f6d3",
      "story.js": "e664598de15a7e9ec20236634a7652976de76db5836413b00c9f1b9021f44cbd"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06"
    ],
    "local_entities": [
      "goldenPass"
    ],
    "source_lines": 260
  },
  {
    "project": "neubrutalism-engine/capn-crunch-hack",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "4d4901301d464a5d3d0ffc89d23e49007197862e5b352587d9ec16680051b9bd",
      "story.js": "7d1b88686846a9073f3f3f76ca8cb660407e9cd9df5d1f98c53e9f85004d7b55"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_SecretTone",
      "S03_WhistleMatch",
      "S04_GlobalBypass",
      "S05_Rebuild",
      "S06_LoopExit"
    ],
    "local_entities": [
      "cerealWhistle"
    ],
    "source_lines": 385
  },
  {
    "project": "neubrutalism-engine/conch-republic-war",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "f5f98df4a188aae8608850b7433e33e74674ff2758fe894fe75b13cdec9b796c",
      "story.js": "f1e837938d64579072f8fe4a806eb3dfc1e925a46476e2c94108472b53f65c48"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_Roadblock",
      "S03_Independence",
      "S04_BreadWar",
      "S05_ForeignAid",
      "S06_LoopExit"
    ],
    "local_entities": [
      "conchFlag",
      "highwayRoadblock",
      "staleBreadWeapon",
      "aidCheck"
    ],
    "source_lines": 443
  },
  {
    "project": "neubrutalism-engine/emperor-norton-money",
    "disposition": "keep",
    "source_sha256": {
      "index.html": "8c85ffc09a8a045f45cfb51c2527ca2b7ba51fead7650f8a348af2c3a2dd419a",
      "story.js": "8dd61b6f991e624df81f5206e8ff3dd414f4f4db851742650e08af5c082b64dc"
    },
    "shot_ids": [
      "S01_Note",
      "S02_Paper",
      "S03_Decrees",
      "S04_Signature",
      "S05_Payment",
      "S06_Funeral",
      "S07_Loop"
    ],
    "local_entities": [],
    "source_lines": 234
  },
  {
    "project": "neubrutalism-engine/invisible-sculpture",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "469016fd3ac2f097fad35e97c0964f030ac9ba7b5b703b9e9a601721af783458",
      "story.js": "1ac3e67c327876ac75566e366ed521d1416529726f8d7649ccab99615769385a"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_AuctionSetup",
      "S03_IoSono",
      "S04_BiddingWar",
      "S05_Certificate",
      "S06_LoopExit"
    ],
    "local_entities": [
      "invisiblePedestal",
      "auctionGavel",
      "certificateDoc"
    ],
    "source_lines": 476
  },
  {
    "project": "neubrutalism-engine/mandel-lottery-14",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "5eccebef1bb7774161d824e691e90150680345b90aaeaf1c34a02ff107f950c8",
      "story.js": "f3214cf3384f4d0b6df430c50903c1e128c3c1500003c3317a37977870140c7d"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06"
    ],
    "local_entities": [
      "lotteryTicket",
      "ticketPrinter",
      "ruleBook"
    ],
    "source_lines": 429
  },
  {
    "project": "neubrutalism-engine/rose-bowl-hack",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "902e64fee4c306fbc14b142dfedfd0d117a850db1976aa51b602d00fe1947c91",
      "story.js": "cdd82baea09b99997e0b0abd912a2a9dffdd891f64c0a4ed51859baab30c49e2"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_NoTeam",
      "S03_HeistSheets",
      "S04_ExpectedHuskies",
      "S05_CaltechReveal",
      "S06_LoopExit"
    ],
    "local_entities": [
      "retroBroadcastTV",
      "caltechCrewBlueprint",
      "halftimeInstructionSheet",
      "caltechBeaver",
      "roseBowlGrandstand"
    ],
    "source_lines": 642
  },
  {
    "project": "neubrutalism-engine/rose-bowl-hack-neu-v2",
    "disposition": "keep",
    "source_sha256": {
      "index.html": "902e64fee4c306fbc14b142dfedfd0d117a850db1976aa51b602d00fe1947c91",
      "story.js": "45fb7e38d98f31fef3f6af4241c5be89281607cf4ced74f7b0183c3e4bc93ef0"
    },
    "shot_ids": [
      "S01_Hook",
      "S02_NoTeam",
      "S03_HeistSheets",
      "S04_ExpectedHuskies",
      "S05_CaltechReveal",
      "S06_LoopExit"
    ],
    "local_entities": [
      "retroBroadcastTV",
      "caltechCrewBlueprint",
      "halftimeInstructionSheet",
      "caltechBeaver",
      "roseBowlGrandstand"
    ],
    "source_lines": 668
  },
  {
    "project": "neubrutalism-engine/traffic-jam-99-phones",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "27f800ee3e90a93c7d28becd5fd5520eeea300a7d88db6b5346248969cf38905",
      "story.js": "3dfca7a7bd8a65e1e9212ce32459ff37f19c3d8222f2db338d00039226a5e431"
    },
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06",
      "S07",
      "S08",
      "S09"
    ],
    "local_entities": [
      "redWagon",
      "phoneUnit",
      "topDownCar"
    ],
    "source_lines": 679
  },
  {
    "project": "og-engines/ai-video-editor/google-domain",
    "disposition": "retire",
    "source_sha256": {
      "page.html": "e62061964fac8489319d5798aaf8905c48b09d6afde17f9873cb218a08d9061f",
      "story.js": "cd82f229e1106cc442128225394014bd39f42f44122e5618d1d1640b017a9142"
    },
    "shot_ids": [],
    "local_entities": [],
    "source_lines": 499
  },
  {
    "project": "og-engines/ai-video-editor/shed-at-dulwich",
    "disposition": "retire",
    "source_sha256": {
      "page.html": "e62061964fac8489319d5798aaf8905c48b09d6afde17f9873cb218a08d9061f",
      "story.js": "a6a657148d2ebf67522a6f6e360613b1132043a2d580c9834796c1eacea1fe44"
    },
    "shot_ids": [],
    "local_entities": [],
    "source_lines": 674
  },
  {
    "project": "og-engines/ai-video-editor/reg-spiers-crate",
    "disposition": "retire",
    "source_sha256": {
      "blueprint-reg-spiers.html": "c1a37eb8f562ace5e719e16ff2d3dab3a325ab7305862a6656f4302563aa6f16",
      "render_blueprint.py": "5b34d4e415ab2162a74b8c6ffa444416781805a14f55d77bce79adf18eeee796"
    },
    "shot_ids": [],
    "local_entities": [],
    "source_lines": 927
  },
  {
    "project": "useful github repos/shed-at-dulwich-v3",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "5fc03605a6788ad164776169ffeb73228e6d4425ae887034bfd2bd53e86b9214",
      "mix_audio.py": "fa7b8718df1249ea3bb14aaf643c0a31757a88766571e99514048bf064bf00b2"
    },
    "shot_ids": [],
    "local_entities": [],
    "source_lines": 335
  },
  {
    "project": "useful github repos/lemo-opuscar-main/films/google-domain",
    "disposition": "retire",
    "source_sha256": {
      "index.html": "9532776f7f4f6e008c7afc3d12dd7d9064225bbc01813cfe1141639c29a69d64",
      "mix.py": "b2515865480d301624b117c3d0c7e25660c3be5489de26530897d2c914535844"
    },
    "shot_ids": [],
    "local_entities": [],
    "source_lines": 375
  }
]
```

### Retirement record for `neubrutalism-engine/rose-bowl-hack-neu-v2` at `neubrutalism-engine/rose-bowl-hack-neu-v2/renders/gateway/render-q_ortncw/candidate.mp4`

```json
{
  "video": "19",
  "project": "neubrutalism-engine/rose-bowl-hack-neu-v2",
  "candidate": "neubrutalism-engine/rose-bowl-hack-neu-v2/renders/gateway/render-q_ortncw/candidate.mp4",
  "sources": {
    "index.html": "902e64fee4c306fbc14b142dfedfd0d117a850db1976aa51b602d00fe1947c91",
    "story.js": "45fb7e38d98f31fef3f6af4241c5be89281607cf4ced74f7b0183c3e4bc93ef0"
  },
  "code_inventory": {
    "shot_ids": [
      "S01_Hook",
      "S02_NoTeam",
      "S03_HeistSheets",
      "S04_ExpectedHuskies",
      "S05_CaltechReveal",
      "S06_LoopExit"
    ],
    "local_entities": [
      "retroBroadcastTV",
      "caltechCrewBlueprint",
      "halftimeInstructionSheet",
      "caltechBeaver",
      "roseBowlGrandstand"
    ]
  }
}
```

### Retirement record for `neubrutalism-engine/emperor-norton-money` at `neubrutalism-engine/emperor-norton-money/renders/gateway/render-7cks3n9b/candidate.mp4`

```json
{
  "video": "20",
  "project": "neubrutalism-engine/emperor-norton-money",
  "candidate": "neubrutalism-engine/emperor-norton-money/renders/gateway/render-7cks3n9b/candidate.mp4",
  "sources": {
    "index.html": "8c85ffc09a8a045f45cfb51c2527ca2b7ba51fead7650f8a348af2c3a2dd419a",
    "story.js": "8dd61b6f991e624df81f5206e8ff3dd414f4f4db851742650e08af5c082b64dc"
  },
  "code_inventory": {
    "shot_ids": [
      "S01_Note",
      "S02_Paper",
      "S03_Decrees",
      "S04_Signature",
      "S05_Payment",
      "S06_Funeral",
      "S07_Loop"
    ],
    "local_entities": []
  }
}
```

### Retirement record for `minimalism-engine/free-lounge-meals-300-fresh` at `minimalism-engine/free-lounge-meals-300-fresh/renders/gateway/render-soqx6j61/candidate.mp4`

```json
{
  "video": "10",
  "project": "minimalism-engine/free-lounge-meals-300-fresh",
  "candidate": "minimalism-engine/free-lounge-meals-300-fresh/renders/gateway/render-soqx6j61/candidate.mp4",
  "sources": {
    "index.html": "d36176d309fcc67bc4a2f1502ddbaa90480ebaefd3c792cb6acd99c7a9bb59de",
    "story.js": "6a0f0c4440802c7c037a02d5b9171a2d5e61453acfdeea113f7b814b7630a703"
  },
  "code_inventory": {
    "shot_ids": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06"
    ],
    "local_entities": []
  }
}
```

### Retirement record for `neubrutalism-engine/pudding-guy` at `neubrutalism-engine/pudding-guy/renders/gateway/render-rrx27puw/candidate.mp4`

```json
{
  "video": "21",
  "project": "neubrutalism-engine/pudding-guy",
  "candidate": "neubrutalism-engine/pudding-guy/renders/gateway/render-rrx27puw/candidate.mp4",
  "sources": {
    "index.html": "38d99ed579b046ed1cabe9835a75ac4e3028c8f80c6779fa0504cf87a1d97151",
    "story.js": "a8affd0e5de52592fc1a0c8f362a5812157be63ea45e3bbc602c86117213cfe4"
  },
  "code_inventory": {
    "shot_ids": [
      "S01_Hook",
      "S02_PromoMath",
      "S03_StoreRaid",
      "S04_SalvationArmy",
      "S05_JackpotPayoff",
      "S06_FinePrintLoop"
    ],
    "local_entities": []
  }
}
```
