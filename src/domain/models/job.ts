import { LatLng } from "./lat-lng"
import { TimeWindow } from "./time-window"

export interface Job {
    id: number
    description: string
    location: LatLng
    setup: number // setup duration
    service: number // service duration
    delivery?: number[]
    pickup?: number[]
    skills: number[]
    priority: number // int between 0-100
    timeWindows: TimeWindow[]
}