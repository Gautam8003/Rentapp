"use client"
import { Input } from "@/components/ui/input"
import { Label } from './ui/label'
import { Button } from './ui/button'
import { useContext, useState } from "react"
import { AppContext } from "@/context/AppContext"
import { ToastAction } from "./ui/toast"
import { useToast } from "./ui/use-toast"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { doc, updateDoc, arrayUnion, serverTimestamp, getDoc, setDoc } from "firebase/firestore";
import { db, storage } from "../../firebaseConfig"
import { MoonLoader } from "react-spinners"

const SellForm = () => {

    const [image, setImage] = useState(null);
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(false)


    const { toast } = useToast()
    const { isAuthenticated, currentUserId, username } = useContext(AppContext);
    const handleSubmit = async (productType) => {

        if (!isAuthenticated) return toast({
            variant: "destructive",
            title: "Please Login",
            description: "You need to login to sell a product",
        })

        try {

            setLoading(true)
            // Upload image to Firebase Storage
            const imageRef = ref(storage, `products/${image.name}`);
            const snapshot = await uploadBytes(imageRef, image);
            const downloadURL = await getDownloadURL(snapshot.ref);

            // Add product data to Firestore
            const productData = {
                name,
                price,
                imageUrl: downloadURL,
                type: productType,
            };
            const userProductsRef = doc(db, "products", currentUserId);

            // Check if document exists
            const docSnap = await getDoc(userProductsRef);
            if (docSnap.exists()) {
                // Update existing document
                await updateDoc(userProductsRef, {
                    username: username,
                    products: arrayUnion(productData),
                    timestamp: serverTimestamp(),
                });
            } else {
                // Create new document
                await setDoc(userProductsRef, {
                    products: [productData],
                    username: username,
                    timestamp: serverTimestamp(),
                });
            }

            setLoading(false)
            toast({
                variant: "success",
                title: "Product Added",
                description: "Your product has been added successfully!",
            });
            setName("");
            setPrice("");
            setImage(null);


        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message,
            });
        }

    }

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImage(file);
    }


    return (
        <>
            {
                loading ? <div className='w-[80vw] sm:w-[60vw] md:w-[25vw] flex justify-center items-center my-32 mx-auto'><MoonLoader color="blue"/></div> : <div className='w-[80vw] sm:w-[60vw] md:w-[25vw] grid mx-auto gap-3 my-10'>
                    <div className="grid w-full  items-center gap-1.5">
                        <Label htmlFor="image">Product Image</Label>
                        <Input type="file" placeholder="Image" required onChange={handleImageChange} />
                    </div>
                    <div className="grid w-full  items-center gap-1.5">
                        <Label htmlFor="name">Product Name</Label>
                        <Input type="text" placeholder="eg: The Table" required onChange={(e) => setName(e.target.value)} value={name} />
                    </div>
                    <div className="grid w-full  items-center gap-1.5">
                        <Label htmlFor="price">Product Price</Label>
                        <Input type="text" placeholder="eg: 1400" required onChange={(e) => setPrice(e.target.value)} value={price} />
                    </div>
                    <div className="flex justify-center gap-3">

                        <Button onClick={() => handleSubmit("sell")}>Sell</Button>
                        <Button onClick={() => handleSubmit("rent")}>Rent</Button>
                    </div>
                </div>
            }
        </>

    )
}

export default SellForm