export interface Step {
    description?: string
    arrival: bigint
    duration: number
    load: number[]
    location: Float32Array
    service: number
    setup: number
    type: string
    violations: number[]
    waiting_time: number
}