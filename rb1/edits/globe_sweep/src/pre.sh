# pre.sh <id> <CoverName> "t1 t2 ..." : data -> sound + cover + stills in parallel -> sh_<id>.png. Stops at the first error.
set -e -o pipefail
id=$1; C=out/COVER_$2.jpg; T="$3"; n=$(( $(echo $T|wc -w)+1 )); h=$((n/2))
python3 src/episodes.py $id > ep_$id.log || { tail -3 ep_$id.log; exit 1; }
grep TOTAL ep_$id.log | cut -c1-600; python3 src/cover_data.py >/dev/null
(timeout 60 node src/cover.cjs web covers $id; ffmpeg -v error -y -i covers/$id.png -vf scale=1080:-1:flags=lanczos -q:v 1 $C) & a=$!
(EP=$id timeout 50 node src/render.cjs web still_$id 60 rev >rv.log; python3 src/audio.py $id 0 121; ls -la fx_$id.wav) & b=$!
EP=$id timeout 60 node src/render.cjs web still_$id still ${T// /,} | grep -E "ERR|frames"; wait $a; wait $b
cd still_$id; ffmpeg -v error -y $(for t in $T; do echo -i s$t.jpg; done) -i ../$C -filter_complex "$(for i in $(seq 0 $((n-1))); do echo -n "[$i]crop=1080:1500:0:200,scale=360:-1[a$i];"; done)$(for i in $(seq 0 $((h-1))); do echo -n "[a$i]"; done)hstack=inputs=$h[x];$(for i in $(seq $h $((n-1))); do echo -n "[a$i]"; done)hstack=inputs=$h[y];[x][y]vstack" ../sh_$id.png
