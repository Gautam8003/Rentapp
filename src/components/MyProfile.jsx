"use client"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { useContext, useEffect } from "react";
import { AppContext } from "@/context/AppContext";
import { useToast } from './ui/use-toast';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { FcGoogle } from "react-icons/fc";
import { ToastAction } from './ui/toast';

const MyProfile = () => {

    const { toast } = useToast()

    const { username, userImage, setUsername, setUserImage, setCurrentUserId, isAuthenticated, setIsAuthenticated } = useContext(AppContext)

    const provider = new GoogleAuthProvider()

    const signInWithGoogle = () => {
        signInWithPopup(auth, provider).then((result) => {
            const credential = GoogleAuthProvider.credentialFromResult(result);
            const token = credential.accessToken;
            const { displayName, photoURL, uid } = result.user
            setUsername(displayName)
            setUserImage(photoURL)
            setCurrentUserId(uid)
            setIsAuthenticated(true)
            toast({
                title: `Welcome ${displayName} 👋`,
            })
        }).catch((error) => {
            toast({
                variant: "destructive",
                title: "Uh oh! Something went wrong.",
                description: "There was a problem with your request.",
                action: <ToastAction altText="Try again">Try again</ToastAction>,
            })
        })
    }

    const signOutWithGoogle = () => {
        auth.signOut().then(() => {
            setUsername("")
            setUserImage("")
            setCurrentUserId("")
            setIsAuthenticated(false)
            toast({
                title: `Goodbye 👋`,
            })
        }).catch((error) => {
            toast({
                variant: "destructive",
                title: "Uh oh! Something went wrong.",
                description: "There was a problem with your request.",
                action: <ToastAction altText="Try again">Try again</ToastAction>,
            })
        })
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                const { displayName, photoURL, uid } = user
                setUsername(displayName)
                setUserImage(photoURL)
                setCurrentUserId(uid)
                setIsAuthenticated(true)
            } else {
                setUsername("")
                setUserImage("")
                setCurrentUserId("")
                setIsAuthenticated(false)
                toast({
                    variant: "destructive",
                    title: "Uh oh! Something went wrong.",
                    description: "Please sign in."
                })
            }
        })

        return () => unsubscribe()
    }, [])


    return (
        <DropdownMenu>

            <DropdownMenuTrigger asChild>

                <Avatar  >
                    <AvatarImage src={` ${userImage ? userImage : "https://github.com/shadcn.png"}`} />
                    <AvatarFallback>{username ? username?.charAt(0).toUpperCase() : "CN"}</AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {
                    !isAuthenticated ? <DropdownMenuItem onClick={signInWithGoogle} className="flex gap-2">
                        <FcGoogle /> Sign In With Google
                    </DropdownMenuItem> : <DropdownMenuItem onClick={signOutWithGoogle} className="flex gap-2">
                        <FcGoogle /> Sign Out
                    </DropdownMenuItem>
                }

            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default MyProfile