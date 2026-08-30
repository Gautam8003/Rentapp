"use client"
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer"
import { FaShoppingCart } from "react-icons/fa"
import { Button } from "./ui/button"
import { useContext } from "react"
import { AppContext } from "@/context/AppContext"
import ProductCard from "./ProductCard"

const CartDrawer = () => {
    const { myProducts } = useContext(AppContext)

    return (
        <Drawer>
            <DrawerTrigger>
                <Button variant="outline" size="icon">
                    <FaShoppingCart className="h-[1.2rem] w-[1.2rem]" />
                </Button>
            </DrawerTrigger>
            <DrawerContent>
                <DrawerHeader>
                    <DrawerTitle>Your Products</DrawerTitle>
                    <DrawerDescription>Your collection is listed below</DrawerDescription>
                </DrawerHeader>
                <div className="flex flex-col sm:flex-row justify-start gap-3 h-[70vh] overflow-y-scroll sm:h-auto ml-4">
                    {
                        myProducts.length === 0 ? <h2 clasName="text-primary text-3xl">Nothing To Show, Plese add some products..</h2> :
                            myProducts.map((item) => (
                                <ProductCard
                                    key={item?.imageUrl}
                                    imageUrl={item?.imageUrl}
                                    name={item?.name}
                                    price={item?.price}
                                    btnText={item?.type}
                                />
                            ))
                    }
                </div>
                <DrawerFooter>
                    <DrawerClose>
                        <Button variant="outline">Cancel</Button>
                    </DrawerClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}

export default CartDrawer
