# makefun-word-freq-1113

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/X3070968507/makefun-word-freq-1113/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/X3070968507/makefun-word-freq-1113/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Fastest top-10 word frequency in Node (standard library only): reads
lowercase ASCII words from `/input/<id>.in` and writes the ten most
frequent words to `/output/<id>.out`, one `<word> <count>` per line,
count descending then word ascending.

The counter is a single byte scan over the input buffer feeding an
open-addressing hash table keyed by each word's bytes in place (FNV-1a
plus a finalizer mix, full byte comparison on probe hits, table doubles
if it ever fills). No string is allocated per word occurrence — only the
final ten words are materialised. Ties are broken by byte-wise
lexicographic comparison, and fewer than ten distinct words are all
written out.

## Run it

```sh
node main.ts
```

It reads the only `.in` file in `/input` and writes the matching `.out`
file in `/output` (`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override
those directories for local testing).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
