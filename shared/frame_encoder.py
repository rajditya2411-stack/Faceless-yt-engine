"""Stream ordered browser frames and reap the encoder even on interruption."""
import asyncio
import base64
import time


async def encode(page, destination, fps, count, draft):
    process = await asyncio.create_subprocess_exec(
        "ffmpeg", "-v", "error", "-y",
        "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-",
        "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv",
        "-c:v", "libx264", "-preset", "ultrafast" if draft else "medium",
        "-crf", "26" if draft else "17", "-pix_fmt", "yuv420p", "-r", str(fps), str(destination),
        stdin=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE,
    )
    stderr = asyncio.create_task(process.stderr.read())
    started = time.perf_counter()
    browser_time = 0.0
    try:
        for frame in range(count):
            before = time.perf_counter()
            data = await page.evaluate(
                "(args) => OP.frame(...args)", [round(frame / fps, 6), .82 if draft else .94, False]
            )
            process.stdin.write(base64.b64decode(data.split(",", 1)[1]))
            browser_time += time.perf_counter()-before
            transport = getattr(process.stdin, "transport", None)
            if transport is None or transport.get_write_buffer_size() > 262144:
                await process.stdin.drain()
            if frame % 150 == 0 or frame == count-1:
                elapsed = max(.01, time.perf_counter()-started)
                print(f"  {frame+1}/{count} frames ({(frame+1)/elapsed:.1f} fps)", flush=True)
        await process.stdin.drain()
        process.stdin.close()
        rc = await process.wait()
        detail = await stderr
        if rc:
            raise RuntimeError(f"FFmpeg frame encoding failed: {detail.decode(errors='replace')}")
    except (BrokenPipeError, ConnectionResetError) as exc:
        detail = await stderr
        raise RuntimeError(f"FFmpeg stopped taking frames: {detail.decode(errors='replace')}") from exc
    finally:
        if process.returncode is None:
            try:
                process.kill()
            except ProcessLookupError:
                pass
            await process.wait()
        await stderr
    total = time.perf_counter()-started
    return {"requested_frames": count, "frame_capture_transfer_s": round(browser_time, 3),
            "encoder_backpressure_and_finalize_s": round(total-browser_time, 3)}
