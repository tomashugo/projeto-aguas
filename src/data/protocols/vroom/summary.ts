import { ComputingTimes } from "./computing-times"

export interface Summary {
    amount: number[]
    computing_times: ComputingTimes
    cost: number
    delivery: number[]
    duration: number
    pickup: number[]
    priority: number
    routes: number
    service: number
    setup: number
    unassigned: number
    violations: number[]
    waiting_time: number
}