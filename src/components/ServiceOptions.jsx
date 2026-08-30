import Image from 'next/image'
import React from 'react'
import { Button } from './ui/button'
import Link from "next/link"

const ServiceOptions = () => {
    return (
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 sm:gap-2 w-[90vw] mx-auto place-items-center my-20'>

            <Link href={"/rent"} className='border w-[20rem] h-[25rem] rounded-2xl flex justify-center items-center ' style={{
                backgroundImage: 'url(https://images.pexels.com/photos/4498125/pexels-photo-4498125.jpeg?auto=compress&cs=tinysrgb&w=600)',
                backgroundSize: 'cover',
            }}>
                <Button className="rounded-2xl px-5" size="lg">Rent</Button>
            </Link>
            <Link href={"/buy"} className='border w-[20rem] h-[25rem] rounded-2xl flex justify-center items-center ' style={{
                backgroundImage: 'url(https://images.pexels.com/photos/4247724/pexels-photo-4247724.jpeg?auto=compress&cs=tinysrgb&w=600)',
                backgroundSize: 'cover',
            }}>
                <Button className="rounded-2xl px-5" size="lg">Buy</Button>
            </Link>
            <Link href={"/sell"} className='border w-[20rem] h-[25rem] rounded-2xl flex justify-center items-center ' style={{
                backgroundImage: 'url(https://images.pexels.com/photos/4498136/pexels-photo-4498136.jpeg?auto=compress&cs=tinysrgb&w=600)',
                backgroundSize: 'cover',
            }}>
                <Button className="rounded-2xl px-5" size="lg">Sell</Button>
            </Link>
            <Link href={"/exchange"} className='border w-[20rem] h-[25rem] rounded-2xl flex justify-center items-center ' style={{
                backgroundImage: 'url(https://images.pexels.com/photos/4498143/pexels-photo-4498143.jpeg?auto=compress&cs=tinysrgb&w=600)',
                backgroundSize: 'cover',
            }}>
                <Button className="rounded-2xl px-5" size="lg">Exchange</Button>
            </Link>
        </div>
    )
}

export default ServiceOptions