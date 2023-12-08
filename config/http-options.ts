import { HttpHeaders } from "@angular/common/http"

const accessToken = localStorage.getItem('accessToken') as string

export const httpOptions = {
    headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
        Authorization: `Bearer ${accessToken}`
    })
}