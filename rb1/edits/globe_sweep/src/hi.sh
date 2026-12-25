g(){ python3 - "$@" <<'P'
import sys
i=int(sys.argv[2]);a,b=float(sys.argv[3]),float(sys.argv[4]);l=-180+i*22.5
print(f"https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=BlueMarble_ShadedRelief_Bathymetry&SRS=EPSG:4326&BBOX={l},{a},{l+22.5},{b}&WIDTH=2048&HEIGHT={round(2048*(b-a)/22.5)}&FORMAT=image/jpeg")
P
}
f(){ curl -s --retry 3 -m 60 -o tex/hi_$1_$2.jpg "$(g $@)"; }; export -f g f
for i in $(seq 0 15); do echo sc_nfl $i 28 40; echo ca_nba $i 24 50; echo id_nhl $i 33 58; done | xargs -P 8 -L1 bash -c 'f $0 $1 $2 $3'
file tex/hi_* | grep -c JPEG
