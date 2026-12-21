#!/bin/bash
set -e
L=/tmp/claude-0/-home-user-Arena-Backend/e10f6b3e-0259-5b1a-892d-85eee3cd1738/scratchpad/utah
cd $L/audio && python3 mix.py
J=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000,aformat=channel_layouts=stereo"
cd $L/video
ffmpeg -v error -y -i picture.mp4 -i ../audio/mix.wav -map 0:v -map 1:a -map_metadata -1 -map_chapters -1 -fflags +bitexact -flags:v +bitexact -flags:a +bitexact \
 -c:v copy -af "$AF" -ac 2 -c:a aac -b:a 256k -shortest \
 -metadata title="I mapped out every Utah starter" -metadata artist="Robert Burns (RB1)" -metadata album_artist="RB1" -metadata album="RB1 Data Maps" -metadata genre="Sports" -metadata date="2026" \
 -metadata copyright="© 2026 RB1 / Robert Burns Show" \
 -metadata description="Utah's 24 starters come from 9 states and Australia: California 6, Utah 5, Florida 4, Arizona 3. Miami starts 11 Floridians. Fiesta Bowl, CFP quarterfinal. Train your football IQ free: playgamr.com/daily" \
 -metadata comment="Comment GAMR for the link. Follow to pick the next team we map." -metadata keywords="Utah Utes,Miami Hurricanes,Fiesta Bowl,College Football Playoff,Devon Dampier,Bennee,football IQ,GAMR,RB1" \
 -metadata creation_time="$(date -u +%Y-%m-%dT%H:%M:%SZ)" -metadata:s:v:0 handler_name="RB1 Video" -metadata:s:a:0 handler_name="RB1 Audio" -metadata:s:v:0 language=eng -metadata:s:a:0 language=eng \
 -movflags +faststart+use_metadata_tags final.mp4
ffprobe -v error -show_entries stream=codec_name,channels:format=duration -of compact final.mp4
ffmpeg -hide_banner -i final.mp4 -af ebur128 -f null - 2>&1 | grep -A1 'Integrated' | tail -2
