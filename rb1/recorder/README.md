# RB1 voice booth
Teleprompter + recorder: https://claude.ai/artifact/FcPW2TjJTsyBX5xFwEQwwN (slug 7650d6ee-656c-4651-8e00-3c5338e4b611). The mic works in Safari/Chrome, not inside the Claude phone app.
- New script: db_write `scripts/<name>` = {title, order (highest shows first), text (**bold**, (pause))}.
- Robert taps Send, then types "recorded". Get the user id with db_whoami, db_list `data/users/<id>` for the newest take (done: true), then db_list `data/users/<id>/take-<n>/parts` with as_file, then `pull_take.py`. Check the byte count against the take.
- Storage is 100 MB in total. Delete a take's documents after the video ships, with Robert's OK.
