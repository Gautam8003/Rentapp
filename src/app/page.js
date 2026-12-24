import Link from "next/link";
import Navbar from "@/components/Navbar";
import ServiceOptions from "@/components/ServiceOptions";
import { Button } from "@/components/ui/button";
import { FiShield, FiRepeat, FiZap, FiArrowRight } from "react-icons/fi";

const features = [
  {
    icon: FiZap,
    title: "Fast & Effortless",
    description:
      "List an item in under a minute or browse available products with instant filtering.",
  },
  {
    icon: FiShield,
    title: "Secure Payments",
    description:
      "Seamless and protected checkout powered by Razorpay for rentals and purchases.",
  },
  {
    icon: FiRepeat,
    title: "Circular Economy",
    description:
      "Save money and reduce waste by renting or exchanging items within your community.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/50 bg-gradient-to-b from-primary/5 via-background to-background">
          <div className="max-w-7xl mx-auto px-6 py-20 sm:py-28 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
              <span>Smart Marketplace for Everyone</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
              Rent, Buy, Sell &amp; Exchange{" "}
              <span className="text-primary">All in One Place</span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Access what you need without the commitment of owning, earn from
              items sitting idle, or trade directly with people near you.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/rent">
                <Button size="lg" className="rounded-xl px-8 h-12 text-base font-semibold gap-2">
                  Explore Rentals
                  <FiArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/sell">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl px-8 h-12 text-base font-semibold"
                >
                  Start Selling
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Service Options */}
        <ServiceOptions />

        {/* Features / Why Choose Us */}
        <section className="border-t border-border/50 bg-muted/30">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Why choose RentApp?
              </h2>
              <p className="mt-2 text-muted-foreground">
                Built to make peer-to-peer commerce simple, safe, and sustainable.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="p-6 rounded-2xl bg-card border border-border/60 shadow-sm"
                  >
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-background">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">RentApp</p>
          <div className="flex items-center gap-6">
            <Link href="/rent" className="hover:text-foreground transition-colors">
              Rent
            </Link>
            <Link href="/buy" className="hover:text-foreground transition-colors">
              Buy
            </Link>
            <Link href="/sell" className="hover:text-foreground transition-colors">
              Sell
            </Link>
            <Link href="/exchange" className="hover:text-foreground transition-colors">
              Exchange
            </Link>
          </div>
          <p>&copy; {new Date().getFullYear()} RentApp. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
