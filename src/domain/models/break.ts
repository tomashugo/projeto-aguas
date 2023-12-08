import { TimeWindow } from "./time-window"

export interface Break {
    timeWindows: TimeWindow[]
    service: number
    description: string
    maxLoad: Int32Array
}