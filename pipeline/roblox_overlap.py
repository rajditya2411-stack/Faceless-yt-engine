"""Keep one browser rendering while the previous JPEG group travels over Playwright."""
import base64
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager


def enable_groups(page):
    page.frame_ms=[]

    def start(ids):
        page.evaluate("""ids=>{
          const groups=[];
          for(let i=0;i<ids.length;i+=5) groups.push(ids.slice(i,i+5));
          const render=indices=>indices.map(i=>{
            const start=performance.now(), jpeg=window.capture(i/30);
            return [i,performance.now()-start,jpeg];
          });
          let pending;
          const schedule=()=>{
            const next=groups.shift();
            if(!next) return;
            pending=new Promise(resolve=>setTimeout(()=>{
              try{resolve(render(next))}
              catch(e){resolve({error:String(e)})}
            },0));
          };
          schedule();
          window.takeFrames=async()=>{
            const group=await pending;
            if(group.error) throw Error(group.error);
            schedule();
            return group;
          };
        }""",ids)

    def take():
        group=page.evaluate("window.takeFrames()")
        page.frame_ms.extend(t for _,t,_ in group)
        return {i:base64.b64decode(raw) for i,_,raw in group}

    page.start_groups=start
    page.take_group=take


@contextmanager
def overlap_audio(three, mix, *args, **kwargs):
    if not three:
        yield lambda: mix(*args,**kwargs)
        return
    with ThreadPoolExecutor(max_workers=1) as worker:
        audio=worker.submit(mix,*args,**kwargs)
        yield audio.result
