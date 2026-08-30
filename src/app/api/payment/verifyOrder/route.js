import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getFirestore, getDoc, doc, updateDoc, setDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../../../firebaseConfig';


const generatedSignature = (razorpayOrderId, razorpayPaymentId) => {
    const keySecret = process.env.RAZORPAY_SECRET;
    if (!keySecret) {
        throw new Error('Razorpay key secret is not defined in environment variables.');
    }
    const sig = crypto
        .createHmac('sha256', keySecret)
        .update(razorpayOrderId + '|' + razorpayPaymentId)
        .digest('hex');
    return sig;
};

export async function POST(request) {
    const { orderCreationId, razorpayPaymentId, razorpaySignature, name, price, imageUrl, userId, type } =
        await request.json();

    const signature = generatedSignature(orderCreationId, razorpayPaymentId);
    if (signature !== razorpaySignature) {
        return NextResponse.json(
            { message: 'payment verification failed', isOk: false },
            { status: 400 }
        );
    }

    if (!name || !price || !imageUrl || !userId || !type) {
        return NextResponse.json(
            { message: 'Invalid data: One or more fields are missing', isOk: false },
            { status: 400 }
        );
    }

    try {
        // Add product data to Firestore
        const productData = {
            name,
            price,
            imageUrl,
            type
        };

        const userProductsRef = doc(db, 'products', userId);

        // Check if document exists
        const docSnap = await getDoc(userProductsRef);
        if (docSnap.exists()) {
            // Update existing document
            const updateData = type === "Rented"
                ? { rented: arrayUnion(productData) }
                : { purchased: arrayUnion(productData) };

            await updateDoc(userProductsRef, {
                ...updateData,
                timestamp: serverTimestamp(),
            });
        } else {
            // Create new document
            const setData = type === "Rented"
                ? { rented: [productData] }
                : { purchased: [productData] };

            await setDoc(userProductsRef, {
                ...setData,
                timestamp: serverTimestamp(),
            });
        }

        return NextResponse.json(
            { message: 'Product added successfully', isOk: true },
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json(
            { message: 'Error adding product', error: error.message, isOk: false },
            { status: 500 }
        );
    }
}