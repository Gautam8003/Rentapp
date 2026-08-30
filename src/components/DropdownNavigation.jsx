import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { HamburgerMenuIcon } from "@radix-ui/react-icons"
import { Button } from "./ui/button"
import Link from "next/link"


const DropdownNavigation = () => {
    return (
        <DropdownMenu >
            <DropdownMenuTrigger>
                <Button variant="outline" size="icon" className="sm:hidden">
                    <HamburgerMenuIcon className="h-[1.2rem] w-[1.2rem]" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuLabel>Other Pages</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <Link href={"/"} >Home</Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Link href={"/sell"} >Sell</Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Link href={"/buy"} >Buy</Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Link href={"/rent"} >Rent</Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>

    )
}

export default DropdownNavigation