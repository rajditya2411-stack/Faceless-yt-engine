import * as MG from '../core/motion_graphics.js';
import {PAL,FONT} from '../core/draw.js';
import {L,Wd} from '../core/timing.js';
import {withCamera} from '../core/camera.js';
import {bootEngine} from '../core/engine.js';
import {buildEvidenceShowcase} from '../../shared/evidence-showcase.js';

bootEngine(()=>buildEvidenceShowcase({MG,PAL,FONT,L,Wd,withCamera,brutal:false}));
