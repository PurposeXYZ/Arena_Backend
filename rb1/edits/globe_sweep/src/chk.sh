# chk.sh "t1 t2 ..." -> shdr.png
T="$1"; n=$(echo $T|wc -w); h=$((n/2)); rm -f still_${2:-draft}/s*.jpg
EP=${2:-draft} WT=20000 timeout 60 node src/render.cjs web still_${2:-draft} still ${T// /,} 2>&1 | grep -E "ERR|TE|frames|Error"
cd still_${2:-draft} && ffmpeg -v error -y $(for t in $T; do echo -i s$t.jpg; done) -filter_complex "$(for i in $(seq 0 $((n-1))); do echo -n "[$i]scale=380:-1[a$i];"; done)$(for i in $(seq 0 $((h-1))); do echo -n "[a$i]"; done)hstack=inputs=$h[x];$(for i in $(seq $h $((n-1))); do echo -n "[a$i]"; done)hstack=inputs=$h[y];[x][y]vstack" ../shdr.png
