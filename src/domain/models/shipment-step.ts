import { LatLng } from "./lat-lng"
import { TimeWindow } from "./time-window"

export interface ShipmentStep {
    id: number
    description: string
    location: LatLng
    setup?: number // setup duration
    service?: number // service duration
    timeWindow: TimeWindow[]
}