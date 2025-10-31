# Add Polyline Route with Start/End Markers to Control Center Map

## Overview
Implemented polyline route visualization on the control-center map by decoding the `geometry` field from ServiceBasket and displaying it alongside order markers with start and end point markers.

## Changes Made

### 1. Package Dependencies
- Added `@mapbox/polyline` package for decoding encoded polyline strings
- Added `@types/mapbox__polyline` for TypeScript type definitions

### 2. ServiceBasket Interface Update
- Added `geometry?: string` field to `ServiceBasketModel` interface in `service-basket.service.ts`

### 3. Control Center Component Updates

#### TypeScript (`control-center.component.ts`)
- Imported `polyline` from `@mapbox/polyline`
- Added `PolylineOptionsType` interface for polyline configuration
- Added `polylines` array property to store route polylines
- Enhanced `plotBasketOrders()` method to:
  - Decode `basket.geometry` using `polyline.decode()`
  - Convert coordinates from `[lat, lng]` to `{lat, lng}` format for Google Maps
  - Create polyline with orange theme color (`#ea580c`)
  - Add start and end markers with default Google Maps red pin icon
  - Include polyline coordinates in bounds calculation for proper map zoom

#### Template (`control-center.component.html`)
- Added `@for` loop to render polylines using `<map-polyline>` component
- Updated marker click handler to prevent modal opening for start/end markers

## Features
- Polyline route visualization in orange color matching control-center theme
- Start marker (beginning of route) with default Google Maps red pin
- End marker (end of route) with default Google Maps red pin
- Automatic map bounds adjustment to include both route and markers
- Route is displayed when clicking "Plotar no Mapa" button for baskets with geometry data

## Technical Details
- Polyline encoding format: Mapbox/Google polyline encoded string
- Coordinate conversion: `[latitude, longitude]` → `{lat, lng}`
- Polyline style: 4px stroke width, orange color, geodesic enabled
- Markers: Start and end use default Google Maps icon (red pin balloon)

