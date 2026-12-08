'use client'

import Link from "next/link"
import {usePathname} from "next/navigation"

export default function SideBar(){
    const currentRoute = usePathname()
    return(
        <div className="w-64 border-r h-screen space-y-2 p-2">
            <div className={`p-2 border rounded-lg ${currentRoute == '/rooms' ? 'bg-blue-100 ml-2' : ''}`}>
                <Link href="/rooms">
                    <p>Rooms</p>
                </Link>
            </div>
            <div className={`p-2 border rounded-lg ${currentRoute == '/bookings' ? 'bg-blue-100 ml-2' : ''}`}>
                <Link href="/bookings">
                    <p>Bookings</p>
                </Link>
            </div>
        </div>
    )
}