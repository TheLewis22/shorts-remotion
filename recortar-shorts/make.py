import subprocess, sys
SRC = "../video-01-mentiras-centimetro.mp4"
shorts = {
  "short-01-la-regla":  ("t1.txt", [(0.3, 5.4), (16.4, 32.4)]),
  "short-02-la-trampa": ("t2.txt", [(81.8, 105.6)]),
  "short-03-me-quieres":("t3.txt", [(0.3, 5.4), (227.3, 250.4)]),
}
FONT = r"C:/Windows/Fonts/arialbd.ttf"
FF = r"../animacion-01/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
for name, (tfile, segs) in shorts.items():
    parts = []
    for i,(a,b) in enumerate(segs):
        parts.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st={b-a-0.15}:d=0.15[a{i}]")
    n = len(segs)
    cat = "".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]"
    fc = ";".join(parts) + ";" + cat + ";" + \
      "[cv]split[s1][s2];" \
      "[s1]scale=-2:1920,crop=1080:1920,boxblur=30:2,eq=brightness=-0.12[bg];" \
      "[s2]scale=1080:-2[fg];" \
      "[bg][fg]overlay=0:(H-h)/2," \
      f"drawtext=fontfile='{FONT}':textfile={tfile}:fontsize=68:fontcolor=white:borderw=6:bordercolor=black:line_spacing=18:x=(w-text_w)/2:y=330," \
      f"drawtext=fontfile='{FONT}':textfile=bottom.txt:fontsize=46:fontcolor=white:borderw=4:bordercolor=black:x=(w-text_w)/2:y=1500,format=yuv420p[ov]"
    cmd = [FF,"-y","-i",SRC,"-filter_complex",fc,"-map","[ov]","-map","[ca]",
           "-c:v","libx264","-crf","19","-preset","medium","-r","30","-c:a","aac","-b:a","192k","-movflags","+faststart",name+".mp4"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(name, r.returncode, r.stderr[-600:] if r.returncode else "")
