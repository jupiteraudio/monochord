# Can a birth chart give the year of a death?

Data: birth hours from the Open Gauquelin files (github.com/tig12/g5): 1,133 members of ruling families (Arno Mueller) and 561 known French people matched with the state death files. `data.py` reads them, `test.py` runs the tests of `PLAN.md`, needs numpy and pyswisseph. The data are not copied here.

| Test | Ruling families, 911 who lived past one year | chance | p | French, 561 | chance | p |
|---|---|---|---|---|---|---|
| T1 Ptolemy, foretold age within 2 years | 3.5% | 3.2% | 0.34 | 2.1% | 2.0% | 0.46 |
| T2 any such direction within 1 year | 5.6% | 5.0% | 0.23 | 4.6% | 5.1% | 0.73 |
| T3 Mars or Saturn to the angles within 1 year | 4.7% | 4.4% | 0.33 | 5.0% | 4.5% | 0.30 |
| T4 Saturn on the day of death | 11.3% | 12.6% | 0.90 | 13.0% | 12.9% | 0.49 |
| T5 hard planet in house 8, years less | -3.1 | 0 | 0.95 | -0.9 | 0 | 0.86 |
| T6 deaths before the first birthday, with the sign | 12.5% of 24 | 19.7% | 0.88 | | | |

The foretold age misses by 36 years on average (families). Guessing the same middle age for everyone misses by 22.
Control: when we let the rule come true for 2 people in 100, the test found it 20 times out of 20.
At least one of T1 to T4 fits 22% of the people, by chance. That is why single examples convince.
Limits: one reading of Ptolemy, one clock rate (a degree for a year), birth hours rounded in many records.
