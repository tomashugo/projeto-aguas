import { Break } from "./break"
import { Cost } from "./cost"
import { LatLng } from "./lat-lng"
import { TimeWindow } from "./time-window"
import { VehicleStep } from "./vehicle-step"

export interface Vehicle {
    profile: 'car' | 'foot' | 'motorcycle'
    description: string
    start?: LatLng[]
    end?: LatLng[]
    capacity: number[]
    costs?: Cost
    skills: number[]
    timeWindow: TimeWindow
    breaks?: Break[]
    speedFactor?: DoubleRange
    maxTasks?: number
    maxTravelTime?: number
    maxDistance?: number
    steps: VehicleStep[]
}
