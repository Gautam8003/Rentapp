"use client"
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/toaster";
import { createContext, useState } from "react";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {

    const [username, setUsername] = useState('')
    const [userImage, setUserImage] = useState('')
    const [currentUserId, setCurrentUserId] = useState('')
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [rentedItems, setRentedItems] = useState([]);
    const [purchasedItems, setPurchasedItems] = useState([]);
    const [myProducts, setMyProducts] = useState([]);
    const [allProducts, setAllProducts] = useState([]);

    return <AppContext.Provider value={{ username, setUsername, userImage, setUserImage, currentUserId, setCurrentUserId, isAuthenticated, setIsAuthenticated, rentedItems, setRentedItems, purchasedItems, setPurchasedItems, allProducts, setAllProducts, myProducts, setMyProducts }} >
        <Navbar />
        <Toaster />
        {children}
        <Footer/>
    </AppContext.Provider>;
}
