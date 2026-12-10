# Video Game Sales — Data Cleaning & Interactive Dashboard

End-to-end data cleaning, preprocessing, feature engineering, and responsive client dashboard for the Video Game Sales dataset (`vg_sales.csv`, `9,999` records across `1980–2020`).

## Project Files

- `vg_sales.csv` — Original raw dataset (`9,999` rows × `11` columns).
- `Video_Game_Sales_Cleaned.csv` — Final cleaned and enriched dataset (`9,999` rows × `15` columns).
- `Cleaning_Summary.csv` — Step-by-step audit summary of all cleaning and preprocessing operations.
- `frontend/` — Responsive HTML, CSS, and JavaScript analytics dashboard (`index.html`, `css/styles.css`, `js/app.js`, `data/dashboard-data.js`).

## Cleaning & Preprocessing Summary

1. **Duplicate Check:** `0` exact duplicate rows found or removed.
2. **Missing Values (`189` → `0`):**
   - `Year` (`159` missing): Imputed using the rounded platform-wise median release year.
   - `Publisher` (`30` missing): Filled with `"Unknown"`.
3. **Data Standardization:** Standardized column names, collapsed extra whitespace in `Name` (`2` titles), converted `Year` from `float64` to `int64`, and preserved `Rank` (`int64`) and all sales columns (`float64` in millions).
4. **Spelling & Text Fixes (`37` fixes):**
   - `30` UTF-8 mojibake encoding fixes in `Name` (e.g., `PokÃ©mon` → `Pokémon`).
   - `6` capitalization fixes in `Name` (`wwe` → `WWE`, `pro evolution soccer 2011` → `Pro Evolution Soccer 2011`).
   - `1` publisher spelling standardization (`Big Ben Interactive` → `Bigben Interactive`).
5. **Feature Engineering (`+4` columns):**
   - `Regional_Sales`: `NA_Sales + EU_Sales + JP_Sales + Other_Sales`
   - `Sales_Category`: `High` (`> 1.00M`), `Medium` (`0.50M–1.00M`), `Low` (`≤ 0.50M`)
   - `Game_Age`: `2026 - Year`
   - `Release_Decade`: Decade bucket (`1980s`–`2020s`)

## Viewing the Dashboard

Open `frontend/index.html` directly in any modern browser, or serve the `frontend/` directory over HTTP:

```bash
python -m http.server 8090 --directory frontend
```
