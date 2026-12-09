# Aria — Web Console (Frontend)

> **Aria** is a field-service management and route-optimization tool for utilities. It manages field service notes, matches jobs to field teams by skill, and builds optimized multi-stop routes — reducing kilometres driven, keeping priority services on track, and using field labour more effectively.

This repository is the **web console** used by planners and dispatchers. It talks to the [Aria backend](https://github.com/tomashugo/projeto-aguas-backend), and the work it plans is executed in the [Aria field app](https://github.com/tomashugo/aria-app).

## What it does

- **Control Center** — live view of execution pace for service notes, with on-track / off-track status.
- **Service basket** — create, view and manage service notes (`service-basket`, `service-basket/view/:id`), including attachments (images/video), order and route sequence.
- **Route planning** — create optimized routes (`create-route`) and inspect them in detail (`route-detail/:id`), with route paths drawn on Google Maps, marker clustering and polylines.
- **Multi-route optimization** — multi-router service backed by the backend routing engine, which implements TSP, CVRP, VRPTW, MDHVRPTW and PDPTW (see the backend README for the algorithms).
- **Planning data** — manage plans, contracts, business partners, contacts, teams, team locations, skills, vehicles, warehouses, materials and service types.
- **Spreadsheet import** — import service data from `.xlsx` files.
- **Operations** — alarms (`alarmes`), base data (`base`), admin area (`adm`) and login.

## Tech stack

- **Angular 20** (`@angular/core ^20.3.3`), **TypeScript ~5.9**
- **Google Maps** — `@angular/google-maps`, `@googlemaps/js-api-loader`, `@googlemaps/markerclusterer`, `@mapbox/polyline`
- **Styling** — Tailwind CSS, Flowbite, Lucide icons
- **Data** — RxJS, `xlsx` for spreadsheet import, `date-fns`
- **Tests** — Jasmine / Karma (`ng test`)

Domain models live in `src/domain/models/` (`Job`, `Route`, `Shipment`, `Vehicle`, `Skill`, `TimeWindow`, `Break`, `Cost`, …). The routing protocol (VROOM DTOs) lives in `src/data/protocols/vroom/`, and API access in `src/app/services/` (`multi-router`, `plan`, `order`, `skill`, `team`, `team-location`, `google-maps-loader`, …).

## Getting started

Prerequisites: Node.js and npm.

```bash
npm install
```

### Google Maps API key

This project uses environment files for configuration. Before running it:

```bash
cp src/environments/environment.template.ts src/environments/environment.development.ts
cp src/environments/environment.template.ts src/environments/environment.ts
```

Get a key in the [Google Cloud Console](https://console.cloud.google.com/) and put it in the environment files as `YOUR_GOOGLE_MAPS_API_KEY_HERE`. Never commit a real key — `environment.ts` is already in `.gitignore`.

### Run

```bash
npm start        # ng serve --configuration development → http://localhost:4200/
npm run build    # production build into dist/
npm test         # unit tests via Karma
```

## Related repositories

- Backend (TypeScript, Express, Prisma, routing engine): https://github.com/tomashugo/projeto-aguas-backend
- Field app (Expo / React Native, Android): https://github.com/tomashugo/aria-app
