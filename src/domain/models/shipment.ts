import { ShipmentStep } from "./shipment-step"

export interface Shipment {
    pickup?: ShipmentStep // mandatory in delivery absence
    delivery?: ShipmentStep // mandatory in pickup absence
    amount: number[]
    skills: number[]
    priority: number // int between 0-100
}