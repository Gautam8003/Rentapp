import React from 'react'
import { Button } from './ui/button'

const Category = () => {
    return (
        <div className='w-screen sm:w-fit px-5 sm:px-0 flex gap-3 mx-auto mt-20 mb-10 overflow-x-scroll sm:overflow-x-hidden scroll-hide'>
            <Button size="lg" className="rounded-3xl">Home Appliances</Button>
            <Button size="lg" className="rounded-3xl">Gardening Equipments</Button>
            <Button size="lg" className="rounded-3xl">Automobile Equipments</Button>
            <Button size="lg" className="rounded-3xl">Electric Equipments</Button>
        </div>
    )
}

export default Category