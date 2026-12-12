## Required answer type: `numeric`

Ask for a measured, approximate, calculated, or rounded number. Include every concrete value, expression, assumption, and unit needed to calculate one determinate result directly in `request`; never refer to omitted code or an omitted expression. Make `response` a non-empty numeric string with its required unit. Use `numeric_tolerance: 0` for an exact result; otherwise use a relative tolerance from `0.001` to `0.05`, where `0.01` means 1%. Put equivalent numeric forms in `accepted_answers` when useful. Set `key_points` to `[]`.
