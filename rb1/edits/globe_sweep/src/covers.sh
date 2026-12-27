# render covers in parallel: covers.sh id...
printf '%s\n' "$@" | xargs -P 4 -I{} timeout 80 node src/cover.cjs web covers {} >/dev/null
I=(tx_nfl sc_nfl ca_nba id_nhl ma_all al_nfl nv_cfb)
ffmpeg -v error -y $(for i in ${I[@]}; do echo -i covers/$i.png; done) -filter_complex "$(for i in 0 1 2 3 4 5 6; do echo -n "[$i]crop=2160:2880:0:480,scale=480:-1:flags=lanczos,pad=488:648:4:4:0x222222[a$i];"; done)color=0x222222:s=488x648:d=1[k];[a0][a1][a2][a3]hstack=inputs=4[x];[a4][a5][a6][k]hstack=inputs=4[y];[x][y]vstack" -frames:v 1 covers_grid.png
