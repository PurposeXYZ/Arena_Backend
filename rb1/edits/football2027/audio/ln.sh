I=$(ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
python3 - "$I" <<'P'
import json,sys,subprocess
d=json.loads(sys.argv[1]);f=f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}"
subprocess.run(['ffmpeg','-y','-v','error','-i','mix.wav','-af',f,'-ar','48000','-ac','2','final.wav'],check=True)
P
ffmpeg -i final.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
