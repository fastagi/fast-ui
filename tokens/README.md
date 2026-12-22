# Tokens

Own shared semantic design values, their schema, and documented units. Keep values independent
of CSS, React, GPUI, and any application backend. Platform conversion belongs beside its consumer
until multiple consumers justify shared generation tooling.

[themes.json](themes.json) holds the five color themes, each with a light and a dark set, and the six
status tones. Themes change color only. The Web build turns it into CSS and stops when a text and
background pair falls below a 4.5 contrast ratio.
See [architecture](../docs/ARCHITECTURE.md).
