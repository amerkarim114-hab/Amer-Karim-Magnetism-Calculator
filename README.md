<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Magnetism and Induction Calculator

Magnetism and electromagnetic induction for secondary-school physics: the force on a current-carrying wire and on a moving charge, the field of a straight wire and a solenoid, Faraday's law, motional emf, and transformers.

## What it does

- **Force on a wire:** `F = B I L sin θ` in newtons, plus the maximum force at 90 degrees so the student sees what the angle costs.
- **Force on a moving charge:** `F = q v B sin θ`, with a note on which way a positive and a negative charge deflect.
- **Magnetic fields:** `B = µ0 I / (2π r)` for a long straight wire and `B = µ0 (N/L) I` for a solenoid, in teslas.
- **Induction:** `ε = −N ΔΦ/Δt` with the sign shown (Lenz's law) and `ε = B L v` for a wire moving through a field.
- **Transformers:** the turns ratio, secondary voltage and current, input and output power, and whether it steps up or down.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: forces, fields, induction, transformers |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks the wire force at 90, 30 and 0 degrees against `BIL sin θ`, the maximum force, the charge force on a proton, the wire and solenoid fields against known values, Faraday's law including the sign, motional emf, the transformer voltage and current ratios, ideal power equality, and the validation errors. Then 500 random cases check the sine dependence, that the force never exceeds `BIL`, the inverse dependence of the wire field on distance, the solenoid field scaling, and that power in equals power out.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Magnetism-Calculator/

## Author

Amer Karim. Unofficial student tool.
