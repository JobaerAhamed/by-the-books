# Totals are off, comparisons fail or numbers may overflow

Name the unit, range and required precision of each quantity first. Most numeric faults come from one of those being assumed.

| Hazard | What happens | Response |
| --- | --- | --- |
| Integer division | `7 / 2` gives `3` in many languages, and a percentage computed as `part / total * 100` gives zero | Multiply first or convert explicitly, and decide the rounding |
| Overflow | Fixed-width integers often wrap silently; signed overflow in C and C++ is undefined | Bound the inputs, check before the operation, or use a wider or arbitrary-precision type |
| Large integers in floating point | Not every integer above 2^53 fits a double, so a 64-bit id read into one can change | Carry ids as strings or a true integer type |
| Float equality | `0.1 + 0.2` is not `0.3` | Compare within a tolerance chosen for the magnitude, relative for large values |
| Money in binary floating point | Cents drift and sums disagree with line items | Integer minor units or a decimal type, with the currency beside it |
| Rounding | Half-up and half-to-even differ; rounding each line differs from rounding the total | Treat mode and point of rounding as business rules and apply them in one place |
| Order of addition | Summing small values after large ones loses them, and parallel sums can differ between runs | Sum in a stable order, or use compensated summation where precision matters |
| NaN | It equals nothing, itself included, and disorders sorting and maximums | Test for it where values enter |
| Implicit conversion | Signed meets unsigned, or a narrow type truncates | Convert visibly and check the range |

**Named constants** carry facts such as rates and limits, so that one edit changes them and the reader learns what the number means. A literal such as `0` or `2` whose meaning is evident needs none.

**Changing numeric behavior changes output.** Stored totals, reconciliations and outside consumers depend on current rounding, even where it is wrong. Record what the code produces today, list which results should differ, and tell the owner about data already written under the old rule.

Verify with boundary inputs: zero, negative, the largest expected value and one beyond it, a half-unit rounding case, and a sum of many small items checked against the independent total.
