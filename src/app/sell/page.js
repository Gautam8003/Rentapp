"use client"
import Category from '@/components/Category'
import SellForm from '@/components/SellForm'
import React from 'react'

const SellPage = () => {
    return (
        <div className='my-20'>
            <h3 className='my-10 mx-auto text-3xl font-bold text-center text-primary'>Add Product To Sell</h3>
            <SellForm />
        </div>
    )
}

export default SellPage