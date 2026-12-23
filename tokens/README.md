# Tokens

Own shared semantic design values, their schema, and documented units. Keep values independent
of CSS, React, GPUI, and any application backend. Platform conversion belongs beside its consumer
until multiple consumers justify shared generation tooling.

[themes.json](themes.json) holds three themes (clean, mist, sand), two accents (pine, plum) and the
six status tones. A theme has a light and a dark color set plus one `shape`: corners, control height,
padding, row spacing and text sizes in pixels (`r-avatar` is a share of the avatar size). An accent
replaces only the main color. The Web build turns it into CSS and stops when a text and background
pair falls below a 4.5 contrast ratio. Shadows and borders per theme are Web-only and live in
`web/styles/base.css`.
See [architecture](../docs/ARCHITECTURE.md).
