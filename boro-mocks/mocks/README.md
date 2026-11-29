# mocks/

One JSON file per business, named by its slug: `<slug>.json`
(e.g. `tasties.json` → the mock lives at `/tasties/`).

Each JSON is the single source of truth for that business's mock — name,
colours, services, hero, 3D model, contact details. Fields that aren't
publicly known stay `null`; business details are never invented.
