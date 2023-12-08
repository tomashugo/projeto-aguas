import { Step } from './step'

export interface Route {
    description: string
    amount: number[]
    cost: number
    delivery: number[]
    duration: number
    pickup: number[]
    priority: number
    service: number
    setup: number
    steps: Step[]
    vehicle: number
    violations: number
    waiting_time: number
}