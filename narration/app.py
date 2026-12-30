"""Windows editor for the local narration worker."""
import os
from pathlib import Path
import queue
import shutil
import subprocess
import sys
import threading
import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import uuid
import winsound

from .studio import DEFAULT, LOCAL, VOICES, inputs, load_script, save


class Editor:
    def __init__(self, root):
        self.root = root
        root.report_callback_exception = lambda kind, error, tb: messagebox.showerror("Narration", str(error))
        self.take = None
        self.busy = None
        self.events = queue.Queue()
        self.overrides = {}
        self.audio = tk.StringVar()
        self.mode = tk.StringVar(value="Generate")
        self.voice = tk.StringVar(value=DEFAULT)
        self.rate = tk.StringVar(value="1.0")
        self.pronunciation = tk.StringVar()
        self.status = tk.StringVar(value="Paste a script with one line per beat.")
        root.title("VoiceStudio   /   Narration")
        root.minsize(800, 570)
        root.geometry("900x660")
        root.configure(bg="#f6f5f0")
        theme = ttk.Style()
        theme.theme_use("clam")
        theme.configure(".", font=("Segoe UI", 11), background="#f6f5f0", foreground="#1e3233")
        theme.configure("TButton", padding=(10, 7), background="#e6e9e3", borderwidth=0)
        theme.configure("Primary.TButton", background="#105a52", foreground="white")
        theme.map("Primary.TButton", background=[("active", "#174740")])
        body = ttk.Frame(root, padding=24)
        body.pack(fill="both", expand=True)
        def row():
            frame = ttk.Frame(body)
            frame.pack(fill="x", pady=5)
            return frame
        def button(parent, label, cmd, primary=False):
            widget = ttk.Button(parent, text=label, command=cmd,
                                style="Primary.TButton" if primary else "TButton")
            widget.pack(side="left", padx=(0, 6))
            return widget
        head = row()
        ttk.Label(head, text="Narration", font=("Segoe UI Semibold", 23)).pack(side="left", expand=True, anchor="w")
        button(head, "Open project", self.open_project)
        button(head, "Save project", self.save_project)
        options = row()
        for name in ["Generate", "Import audio"]:
            ttk.Radiobutton(options, text=name, value=name, variable=self.mode).pack(side="left", padx=(0, 14))
        ttk.Combobox(options, values=list(VOICES), textvariable=self.voice, state="readonly", width=16).pack(side="left")
        button(options, "Choose audio", self.choose_audio)
        ttk.Label(options, textvariable=self.audio, width=22).pack(side="left", fill="x", expand=True)
        script = row()
        ttk.Label(script, text="Script", font=("Segoe UI Semibold", 14)).pack(side="left", expand=True, anchor="w")
        button(script, "Load text or JSON", self.import_script)
        self.text = tk.Text(body, font=("Segoe UI", 13), wrap="word", relief="flat", padx=14, pady=12,
                            spacing3=7, height=8, undo=True)
        self.text.pack(fill="both", expand=True)
        ttk.Label(row(), text="Select a line with the cursor to edit its delivery.").pack(side="left")
        delivery = row()
        self.line = ttk.Label(delivery, width=8)
        self.line.pack(side="left")
        ttk.Label(delivery, text="Speed  ").pack(side="left")
        ttk.Spinbox(delivery, from_=0.5, to=2, increment=0.05, textvariable=self.rate, width=6).pack(side="left")
        ttk.Label(delivery, text="    Say as  ").pack(side="left")
        ttk.Entry(delivery, textvariable=self.pronunciation).pack(side="left", expand=True, fill="x")
        self.current = 0
        self.text.bind("<KeyRelease>", self.select)
        self.text.bind("<ButtonRelease-1>", self.select)
        self.select()
        controls = row()
        button(controls, "Create take", lambda: self.start("create"), True)
        button(controls, "Audition line", lambda: self.start("audition"))
        button(controls, "Retry line", lambda: self.start("retry"))
        button(controls, "Cancel job", self.cancel)
        player = row()
        button(player, "Play take", self.play)
        button(player, "Stop", self.stop)
        button(player, "Export bundle", self.export)
        button(player, "Saved takes", self.browse)
        ttk.Label(row(), textvariable=self.status, wraplength=740).pack(anchor="w")
        root.protocol("WM_DELETE_WINDOW", self.close)
        root.after(150, self.poll)

    def remember(self):
        self.overrides.setdefault(self.current, {}).update(speed=self.rate.get(), pronunciation=self.pronunciation.get())

    def select(self, event=None):
        if event:
            self.remember()
        self.current = int(self.text.index("insert").split(".")[0])-1
        self.line.configure(text=f"Line {self.current+1}")
        data = self.overrides.get(self.current, {})
        self.rate.set(data.get("speed", 1))
        self.pronunciation.set(data.get("pronunciation", ""))

    def project(self):
        self.remember()
        rows = [dict(text=text.strip(), **self.overrides.get(i, {}))
                for i, text in enumerate(self.text.get("1.0","end-1c").splitlines())]
        return dict(lines=rows, voice=self.voice.get(), mode=self.mode.get(), audio=self.audio.get(),
                    take=str(self.take) if self.take else None)

    def set_rows(self, rows):
        self.text.delete("1.0","end")
        self.text.insert("1.0","\n".join(r["text"] for r in rows))
        self.overrides = {i: {k: r[k] for k in ("speed","pronunciation","gap") if k in r}
                          for i,r in enumerate(rows)}
        self.text.mark_set("insert","1.0")
        self.select()
        self.take = None

    def choose_audio(self):
        path = filedialog.askopenfilename(filetypes=[("Audio","*.mp3 *.wav *.m4a *.flac *.ogg")])
        if path:
            self.audio.set(path)
            self.mode.set("Import audio")

    def import_script(self):
        if self.busy:
            return self.status.set("Finish or cancel the active job before loading another script.")
        path = filedialog.askopenfilename(filetypes=[("Script","*.txt *.json")])
        if path:
            self.set_rows(load_script(Path(path)))

    def open_project(self):
        if self.busy:
            return self.status.set("Finish or cancel the active job before opening a project.")
        path = filedialog.askopenfilename(filetypes=[("Project","*.json")])
        if path:
            cfg = inputs.read(Path(path))
            self.set_rows(cfg["lines"])
            self.mode.set(cfg["mode"])
            self.voice.set(cfg["voice"])
            self.audio.set(cfg["audio"])
            self.take = Path(cfg["take"]) if cfg.get("take") else None

    def save_project(self):
        path = filedialog.asksaveasfilename(defaultextension=".json")
        if path:
            save(Path(path), self.project())

    def start(self, action):
        if self.busy:
            return self.status.set("A job is already running. Cancel it or wait for it to finish.")
        cfg = self.project()
        if not cfg["lines"] or any(not r["text"] for r in cfg["lines"]):
            return self.status.set("Supply a script with one nonempty line per beat.")
        if action != "create" and self.current >= len(cfg["lines"]):
            return self.status.set("Select a spoken line.")
        path = LOCAL / "jobs" / (uuid.uuid4().hex+".json")
        worker = Path(sys.executable).with_name("python.exe")
        cmd = [str(worker), "-B", "-m", "narration.studio", str(path), "--voice", cfg["voice"]]
        if cfg["mode"] == "Import audio":
            if action != "create" or not cfg["audio"]:
                return self.status.set("Choose a recording and create a take. Line synthesis is available in Generate.")
            cmd += ["--audio", cfg["audio"]]
        if action == "retry":
            if not self.take:
                return self.status.set("Create a take first.")
            cmd += ["--retry", str(self.take), "--line", str(self.current+1)]
        if action == "audition":
            cfg["lines"] = [cfg["lines"][self.current]]
            cmd.append("--audition")
        save(path, cfg)
        self.status.set("Starting local speech worker…")
        self.busy = subprocess.Popen(cmd, cwd=LOCAL.parents[1], stdout=subprocess.PIPE,
                                     stderr=subprocess.STDOUT, text=True, creationflags=subprocess.CREATE_NO_WINDOW,
                                     env={**os.environ,"HF_HUB_OFFLINE":"1","PYTHONIOENCODING":"utf-8"},
                                     encoding="utf-8",errors="replace")
        def listen(proc):
            last = ""
            for line in proc.stdout:
                if line.strip():
                    last = line.strip()
                    self.events.put(("progress", last))
            self.events.put(("failed" if proc.wait() else action, last))
            path.unlink(missing_ok=True)
        threading.Thread(target=listen, args=(self.busy,), daemon=True).start()

    def poll(self):
        while not self.events.empty():
            kind, value = self.events.get()
            if kind == "progress":
                self.status.set(value[-190:])
                continue
            self.busy = None
            if kind == "failed":
                self.status.set("Job stopped. " + value[-170:])
            elif kind == "audition":
                self.status.set("Line audition")
                self.play(Path(value))
            else:
                self.take = Path(value)
                self.status.set("Take saved   /   "+self.take.name)
        self.root.after(150, self.poll)

    def cancel(self):
        if self.busy and self.busy.poll() is None:
            subprocess.run(["taskkill","/T","/F","/PID",str(self.busy.pid)],creationflags=subprocess.CREATE_NO_WINDOW)

    def close(self):
        self.cancel()
        self.stop()
        self.root.destroy()

    def play(self, take=None):
        take = take or self.take
        if take:
            winsound.PlaySound(str(take/"data/narration.wav"),winsound.SND_ASYNC | winsound.SND_FILENAME)

    def stop(self):
        winsound.PlaySound(None,0)

    def browse(self):
        folder = LOCAL / "takes"
        folder.mkdir(parents=True,exist_ok=True)
        os.startfile(folder)

    def export(self):
        if not self.take:
            return self.status.set("Create a take first.")
        directory = filedialog.askdirectory()
        if directory:
            destination = Path(directory) / self.take.name
            inputs.verify_bundle(self.take)
            if destination.exists():
                return self.status.set("This take already exists in that folder.")
            staging = Path(directory) / (".export-" + uuid.uuid4().hex)
            try:
                shutil.copytree(self.take, staging)
                inputs.verify_bundle(staging)
                staging.rename(destination)
            finally:
                if staging.is_dir():
                    shutil.rmtree(staging)
            self.status.set(f"Exported {destination}")


if __name__ == "__main__":
    window = tk.Tk()
    Editor(window)
    window.mainloop()
