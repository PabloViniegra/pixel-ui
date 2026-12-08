Use `Sparkline` for a trend and `BarChart` for a few magnitudes inside cards, table cells and stat tiles. Use `Heatmap` for activity, load or latency laid out over days and hours, and `UptimeGrid` for a status-page strip of up, degraded and down periods.

- They are glanceable summaries with no axes, legends or multiple series. For analysis-grade charts use a charting library.
- `label` is required and should say what is measured and over what period; it starts the screen-reader summary.
- Pass `format` so values read with their unit. `highlight` marks one column; keep the default `last` for time series.
- `BarChart` treats negatives as zero.
- `Heatmap` fills each column top to bottom: keep `rows={7}` with one value per day for a calendar, or use `rows={24}` for hours. Pass `null` for periods with no data, not `0`.
- `UptimeGrid` computes uptime over the periods with data, counting `degraded` as up. Up periods fill the column, degraded ones half and down ones a single cell, so status reads by height as well as colour. Give each period a `label` (its date) so the hover readout says when it happened; translate the status words with `statusLabels`.
