export interface IEvents{
    title:string,
    description:string,
    category:string,
    date: Date | string,
    location:string,
    total_seats:number,
    available_seats:number,
    price:number
    organizer_id:number|string
}
export interface Iid{
    id:string
}