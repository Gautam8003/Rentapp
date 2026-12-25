import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

const services = [
  {
    title: "Rent",
    description: "Borrow what you need, only for as long as you need it.",
    href: "/rent",
    image:
      "https://images.pexels.com/photos/4498125/pexels-photo-4498125.jpeg?auto=compress&cs=tinysrgb&w=800",
    badge: "Flexible",
  },
  {
    title: "Buy",
    description: "Discover quality pre-owned and new items at great prices.",
    href: "/buy",
    image:
      "https://images.pexels.com/photos/4247724/pexels-photo-4247724.jpeg?auto=compress&cs=tinysrgb&w=800",
    badge: "Best Value",
  },
  {
    title: "Sell",
    description: "Turn your unused items into cash with quick, easy listings.",
    href: "/sell",
    image:
      "https://images.pexels.com/photos/4498136/pexels-photo-4498136.jpeg?auto=compress&cs=tinysrgb&w=800",
    badge: "Earn Fast",
  },
  {
    title: "Exchange",
    description: "Swap items directly with others in the community.",
    href: "/exchange",
    image:
      "https://images.pexels.com/photos/4498143/pexels-photo-4498143.jpeg?auto=compress&cs=tinysrgb&w=800",
    badge: "Zero Cash",
  },
];

const ServiceOptions = () => {
  return (
    <section id="services" className="max-w-7xl mx-auto px-6 py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Choose how you want to transact
        </h2>
        <p className="mt-3 text-muted-foreground text-base sm:text-lg">
          One platform for every need—whether you&apos;re looking to rent for a
          weekend, buy for keeps, sell for cash, or trade.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {services.map((service) => (
          <Link
            key={service.title}
            href={service.href}
            className="group relative h-[22rem] rounded-2xl overflow-hidden border border-border/60 shadow-sm hover:shadow-xl transition-all duration-300"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
              style={{ backgroundImage: `url(${service.image})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 group-hover:from-black/90 transition-colors duration-300" />

            <div className="relative h-full flex flex-col justify-between p-6 text-white">
              <div className="flex justify-end">
                <span className="text-xs font-medium uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20">
                  {service.badge}
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                  {service.title}
                  <FiArrowRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </h3>
                <p className="mt-2 text-sm text-white/80 leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default ServiceOptions;
