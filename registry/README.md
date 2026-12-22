# Registry

Own resource metadata and future reproducible distribution outputs. A resource describes identity,
platform, style/theme compatibility, dependencies, source revision, examples, license, and evidence.
The full schema is not defined yet.

Component source remains in its platform directory. Do not hand-maintain copies here.
Web exports may target shadcn registry consumers; mobile and Rust need separately validated
installation instructions. Catalog membership is not proof of cross-platform support.

The Web gallery generates shadcn registry items from the component source and serves them on
localhost only, see [web](../web/README.md). There is no public endpoint, own CLI, or MCP server yet. See [architecture](../docs/ARCHITECTURE.md).
