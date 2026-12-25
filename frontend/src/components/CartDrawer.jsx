"use client";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { FaShoppingCart } from "react-icons/fa";
import { Button } from "./ui/button";
import { useContext } from "react";
import { AppContext } from "@/context/AppContext";
import { formatCurrency } from "@/lib/security";
import SafeImage from "./ui/SafeImage";

const CartDrawer = () => {
  const { myProducts, orders } = useContext(AppContext);
  const items = orders.length > 0 ? orders : myProducts;

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Open orders drawer">
          <FaShoppingCart className="h-[1.1rem] w-[1.1rem]" />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Your Orders &amp; Rentals</DrawerTitle>
          <DrawerDescription>Protected by Rent App Escrow</DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col sm:flex-row justify-start gap-3 max-h-[60vh] overflow-y-auto px-4 pb-2">
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm py-6">
              Nothing to show yet — browse Rent &amp; Buy to get started.
            </p>
          ) : (
            items.map((item, idx) => (
              <div
                key={item?.id || item?.imageUrl || idx}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 min-w-[260px]"
              >
                <SafeImage
                  src={item?.imageUrl}
                  alt={item?.title || item?.name || "Item"}
                  className="w-14 h-14 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {item?.title || item?.name}
                  </p>
                  <p className="text-xs font-bold text-primary">
                    {formatCurrency(item?.price)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default CartDrawer;
