import { Route } from './route'
import { Summary } from './summary'

export interface ResponseRouteDto {
    code: number
    routes: Route[]
    summary: Summary
    unassigned: number[]
}