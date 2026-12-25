"use client";
import React, { useContext, useEffect } from "react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { AppContext } from "@/context/AppContext";
import { useToast } from "./ui/use-toast";
import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "../../firebaseConfig";
import { FcGoogle } from "react-icons/fc";
import {
  FiGrid,
  FiPackage,
  FiShoppingBag,
  FiRepeat,
  FiSettings,
  FiLogOut,
  FiShield,
} from "react-icons/fi";

const MyProfile = () => {
  const { toast } = useToast();
  const {
    username,
    userImage,
    setUsername,
    setUserImage,
    setCurrentUserId,
    isAuthenticated,
    setIsAuthenticated,
  } = useContext(AppContext);

  const signInWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
      .then((result) => {
        const { displayName, photoURL, uid } = result.user;
        setUsername(displayName || "Member");
        setUserImage(photoURL || "");
        setCurrentUserId(uid || "");
        setIsAuthenticated(true);
        toast({
          title: `Welcome, ${displayName || "Member"}!`,
          description: "Your Rent App account is ready.",
        });
      })
      .catch((error) => {
        toast({
          variant: "destructive",
          title: "Sign-in cancelled or failed",
          description: error?.message || "Please try again.",
        });
      });
  };

  const signOutWithGoogle = () => {
    auth
      .signOut()
      .then(() => {
        setUsername("");
        setUserImage("");
        setCurrentUserId("");
        setIsAuthenticated(false);
        toast({
          title: "Signed out successfully",
          description: "See you soon on Rent App.",
        });
      })
      .catch((error) => {
        toast({
          variant: "destructive",
          title: "Unable to sign out",
          description: error?.message || "Please try again.",
        });
      });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const { displayName, photoURL, uid } = user;
        setUsername(displayName || "Member");
        setUserImage(photoURL || "");
        setCurrentUserId(uid || "");
        setIsAuthenticated(true);
      } else {
        setUsername("");
        setUserImage("");
        setCurrentUserId("");
        setIsAuthenticated(false);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open user profile menu"
          className="relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-transform hover:scale-105"
        >
          <Avatar className="h-9 w-9 border border-border">
            <AvatarImage
              src={userImage || undefined}
              alt={username || "User avatar"}
            />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
              {username ? username.charAt(0).toUpperCase() : "RA"}
            </AvatarFallback>
          </Avatar>
          {isAuthenticated && (
            <span
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-success ring-2 ring-background"
              title="Signed in & Verified"
              aria-hidden="true"
            />
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold leading-none truncate">
                {isAuthenticated ? username || "Verified Member" : "Guest Account"}
              </p>
              {isAuthenticated && (
                <FiShield
                  className="w-3.5 h-3.5 text-success shrink-0"
                  aria-label="Verified"
                />
              )}
            </div>
            <p className="text-xs leading-none text-muted-foreground">
              {isAuthenticated
                ? "Google OAuth • Verified Member"
                : "Sign in to sync bookings & payouts"}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
            <FiGrid className="w-4 h-4 text-muted-foreground" />
            <span>Dashboard</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/dashboard?tab=listings" className="flex items-center gap-2 cursor-pointer">
            <FiPackage className="w-4 h-4 text-muted-foreground" />
            <span>Listings</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/dashboard?tab=orders" className="flex items-center gap-2 cursor-pointer">
            <FiShoppingBag className="w-4 h-4 text-muted-foreground" />
            <span>My Orders</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/exchange?tab=inbox" className="flex items-center gap-2 cursor-pointer">
            <FiRepeat className="w-4 h-4 text-muted-foreground" />
            <span>Swaps</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/dashboard?tab=settings" className="flex items-center gap-2 cursor-pointer">
            <FiSettings className="w-4 h-4 text-muted-foreground" />
            <span>Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        {!isAuthenticated ? (
          <DropdownMenuItem onClick={signInWithGoogle} className="flex items-center gap-2 cursor-pointer font-medium">
            <FcGoogle className="w-4 h-4" />
            <span>Sign In With Google</span>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onClick={signOutWithGoogle}
            className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
          >
            <FiLogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default MyProfile;
