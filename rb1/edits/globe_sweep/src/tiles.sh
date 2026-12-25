# 8x4 tiles 45deg each at 2048px => 16384x8192 
g(){ lo=$1; la=$2; curl -s --retry 3 -m 100 -o tex/t_${lo}_${la}.jpg "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=BlueMarble_ShadedRelief_Bathymetry&SRS=EPSG:4326&BBOX=$lo,$la,$((lo+45)),$((la+45))&WIDTH=2048&HEIGHT=2048&FORMAT=image/jpeg"; }
export -f g
for la in 45 0 -45 -90; do for lo in -180 -135 -90 -45 0 45 90 135; do echo $lo $la; done; done | xargs -P 6 -L1 bash -c 'g $0 $1'
ls tex/t_* | wc -l
