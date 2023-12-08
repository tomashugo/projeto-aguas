export interface VehicleStep {
    type: 'start' | 'job' | 'pickup' | 'delivery' | 'break' | 'end'
    serviceAt: number
    serviceAfter: number
    serviceBefore: number
}