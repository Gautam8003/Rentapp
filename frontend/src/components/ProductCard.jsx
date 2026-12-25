"use client"
import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,

} from "@/components/ui/card"

import React, { useContext } from 'react'
import { Button } from "./ui/button"
import { usePathname } from "next/navigation"
import { AppContext } from "@/context/AppContext"
import { useToast } from "./ui/use-toast"

const ProductCard = ({ imageUrl = "https://dummyimage.com/600x400/000/fff", name = "New Product", price = 5000, btnText = "Not Active" }) => {

    const pathname = usePathname()
    const { toast } = useToast()

    const { username, currentUserId } = useContext(AppContext)

    const calculateRent = (price) => (5 / 100) * price;

    const createOrderId = async (amount) => {
        try {
            const response = await fetch('/api/payment/generateOrder', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: parseFloat(amount) * 100,
                }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            return data.orderId;
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error Creating Order",
                description: error.message,
            })
        }
    };

    const processPayment = async (amount, name, type, imageUrl) => {
        console.log("Price is ", amount)
        try {
            const orderId = await createOrderId(amount);
            const options = {
                key: process.env.RAZORPAY_KEY_ID,
                amount: amount,
                name: username,
                description: 'description',
                order_id: orderId,
                handler: async function (response) {
                    const data = {
                        orderCreationId: orderId,
                        razorpayPaymentId: response.razorpay_payment_id,
                        razorpayOrderId: response.razorpay_order_id,
                        razorpaySignature: response.razorpay_signature,
                        price: amount,
                        name,
                        type,
                        imageUrl,
                        userId: currentUserId
                    };

                    const result = await fetch('/api/payment/verifyOrder', {
                        method: 'POST',
                        body: JSON.stringify(data),
                        headers: { 'Content-Type': 'application/json' },
                    });
                    const res = await result.json();
                    if (res.isOk) toast({
                        title: "Payment Success",
                    });
                    else {
                        toast({
                            title: "Payment Failed",
                            description: res.message,

                        })
                    }
                },
                prefill: {
                    name: username,
                },
                theme: {
                    color: '#3399cc',
                },
            };
            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', function (response) {
                alert(response.error.description);
            });
            rzp1.open();
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error Processing Payment",
                description: error.message,
            })
        }
    };

    return (
        <Card key={imageUrl} className="w-fit mx-auto sm:mx-0 ">
            <img src={imageUrl} alt={name} width={320} height={224} loading="lazy" decoding="async" className="w-[20rem] h-56 object-cover rounded-lg " />
            <CardContent className="p-4 flex justify-between items-center">
                <div >
                    <CardTitle >{name}</CardTitle>
                    <CardDescription >₹{pathname == "/rent" ? calculateRent(price) + "/m" : price}</CardDescription>
                </div>
                <Button onClick={() => pathname == "/rent" ? processPayment(calculateRent(price), name, "Rented", imageUrl) : processPayment(price, name, "Purchased", imageUrl)}>{btnText}</Button>
            </CardContent>
        </Card>
    )
}

export default ProductCard
