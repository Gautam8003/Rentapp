"use client";
import Category from '@/components/Category'
import ProductCard from '@/components/ProductCard';
import { AppContext } from '@/context/AppContext';
import { useContext, useState } from 'react'

const RentPage = () => {

    const { allProducts } = useContext(AppContext)
    const [products, setProducts] = useState(allProducts?.filter((product) => product.type === 'rent'))



    return (
        <div>
            <Category />
            <div className="container mx-auto px-4 ">
                <h1 className="text-2xl font-bold text-gray-400 text-center my-16">What would you like to Rent?</h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-10 mx-auto  md:w-[60vw]">
                    {products.map((product) => (
                        <ProductCard key={product.imageUrl} imageUrl={product.imageUrl} name={product.name} price={product.price} btnText='Rent Now' />
                    ))}
                </div>
            </div>
        </div>
    )
}

export default RentPage