import { Job } from "./job";
import { Shipment } from "./shipment";
import { Vehicle } from "./vehicles";

export interface Route {
    vehicles?: Vehicle[]
    jobs?: Job[]
    shipments?: Shipment[]
}