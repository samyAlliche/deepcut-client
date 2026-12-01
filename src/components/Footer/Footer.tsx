import React from "react";
import SocialLinks from "@/components/Footer/SocialLinks";
import Image from "next/image";

const Footer = () => {
  return (
    <footer className="w-full pt-5 pb-1 flex flex-col md:flex-row md:justify-between items-center gap-y-4 md:gap-y-0 text-subtle-foreground text-sm font-bold mt-auto">
      <div className="flex items-center order-2 md:order-1 font-extrabold">
        © {new Date().getFullYear()} deepcut
      </div>
      <div className="group flex items-center gap-2 order-1 md:order-2">
        <span>made with</span>
        <Image
          src="/22heart.png"
          alt="Heart"
          width={18}
          height={18}
          className="transition-transform group-hover:scale-125"
        />
        <span>
          by <strong className="text-muted-foreground font-extrabold">twxntytwo.</strong>
        </span>
      </div>
      <div className="order-3">
        <SocialLinks />
      </div>
    </footer>
  );
};

export default Footer;
