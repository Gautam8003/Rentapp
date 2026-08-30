"use client"
import Image from "next/image"

import Link from "next/link"
import { ToggleTheme } from "./ToggleTheme";


import MyProfile from "./MyProfile";
import CartDrawer from "./CartDrawer";
import { useContext, useEffect } from "react";
import { AppContext } from "@/context/AppContext";
import { fetchAllProducts, fetchPurchasedItems, fetchRentedItems } from "@/utils/FetchProducts";
import { useToast } from "./ui/use-toast";
import { usePathname } from "next/navigation";
import DropdownNavigation from "./DropdownNavigation";

const Navbar = () => {


    const { toast } = useToast();
    const pathname = usePathname()
    const { setAllProducts, setRentedItems, setPurchasedItems, setMyProducts, currentUserId, } = useContext(AppContext)


    useEffect(() => {
        if (currentUserId) {
            const getProducts = async () => {
                try {
                    const productsList = await fetchAllProducts();
                    const rented = await fetchRentedItems(currentUserId);
                    const purchased = await fetchPurchasedItems(currentUserId);

                    // Calling the api only one time and then adding the data to the global states
                    setRentedItems(rented);
                    setPurchasedItems(purchased);
                    setMyProducts([...rented, ...purchased]);

                    // Flatten the rented and purchased items to a set of image URLs for easy comparison
                    const myProductUrls = new Set([...rented, ...purchased].map((product) => product.imageUrl));

                    // Filter products that are not rented or purchased by the current user
                    const filteredProducts = productsList.filter((product) => !myProductUrls.has(product.imageUrl));

                    setAllProducts(filteredProducts);
                } catch (error) {
                    toast({
                        variant: "destructive",
                        title: "Error",
                        description: error.message,
                    });
                }
            }
            getProducts();
        } else {
            const getProducts = async () => {
                const productsList = await fetchAllProducts();
                setAllProducts(productsList);
            }
            getProducts()
        }

    }, [toast, currentUserId])

    return (
        <div className="flex flex-row justify-between items-center px-8 py-5 shadow-md dark:bg-slate-900">
            <Link href={"/"}><Image src="/logo.png" width={50} height={50} className="" /></Link>
            <ul className="sm:flex gap-3 text-gray-600 text-xl font-semibold hidden ">
                <Link href={"/"} className={`${pathname == "/" && "text-primary border-b-2 border-primary"} px-3 hover:scale-105 transition-all ease-linear duration-300 cursor-pointer hover:text-primary`}>Home</Link>
                <Link href={"/sell"} className={`${pathname == "/sell" && "text-primary border-b-2 border-primary"} px-3 hover:scale-105 transition-all ease-linear duration-300 cursor-pointer hover:text-primary`}>Sell</Link>
                <Link href={"/rent"} className={`${pathname == "/rent" && "text-primary border-b-2 border-primary"} px-3 hover:scale-105 transition-all ease-linear duration-300 cursor-pointer hover:text-primary`}>Rent</Link>
                <Link href={"/buy"} className={`${pathname == "/buy" && "text-primary border-b-2 border-primary"} px-3 hover:scale-105 transition-all ease-linear duration-300 cursor-pointer hover:text-primary`}>Buy</Link>
                <Link href={"/exchange"} className={`${pathname == "/exchange" && "text-primary border-b-2 border-primary"} px-3 hover:scale-105 transition-all ease-linear duration-300 cursor-pointer hover:text-primary`}>Exchange</Link>

            </ul>

            {/* <div className="flex justify-center items-center gap-2">
                <input type="search" name="search" id="search" placeholder="Search here..." className="px-3 py-2 w-[30vw] rounded-md outline-none focus:border-2 border-black transition-all ease-in-out duration-300 bg-gray-200" />
                <IoSearchSharp className="text-2xl" />
            </div> */}
            <div className="flex justify-center items-center gap-3 text-primary">
                <DropdownNavigation />
                <CartDrawer />
                <ToggleTheme />
                <MyProfile />

            </div>
        </div>
    )
}

export default Navbar