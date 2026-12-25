import { collection, doc, getDoc, getDocs } from "firebase/firestore"
import { db } from "../../firebaseConfig"

export const fetchAllProducts = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const productsList = [];

        querySnapshot.forEach((doc) => {
            const userProducts = doc.data().products;
            if (userProducts && Array.isArray(userProducts)) {
                productsList.push(...userProducts);
            }
        })

        return productsList;
    } catch (error) {
        throw new Error("Failed to fetch products: " + error.message);
    }
}
export const fetchRentedItems = async (userId) => {
    try {
        const userDoc = doc(db, "products", userId);
        const docSnap = await getDoc(userDoc);

        if (docSnap.exists()) {
            const userData = docSnap.data();
            return userData.rented || [];
        } else {
            return [];
        }
    } catch (error) {
        throw new Error("Failed to fetch rented items: " + error.message);
    }
};
export const fetchPurchasedItems = async (userId) => {
    try {
        const userDoc = doc(db, "products", userId);
        const docSnap = await getDoc(userDoc);

        if (docSnap.exists()) {
            const userData = docSnap.data();
            return userData.purchased || [];
        } else {
            return [];
        }
    } catch (error) {
        throw new Error("Failed to fetch purchased items: " + error.message);
    }
};