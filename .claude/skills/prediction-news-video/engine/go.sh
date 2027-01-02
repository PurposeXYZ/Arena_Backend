for k in 0 1 2 3; do node render.cjs $k 9999 4 wide > log$k 2>&1 & done; wait; cat log?
