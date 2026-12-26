for e in "$@"; do rm -rf fr_$e; for i in 0 1 2 3; do EP=$e node src/render.cjs web fr_$e 60 $i 4 > r_$e$i.log 2>&1 & done; wait; echo $e $(ls fr_$e | wc -l); done
