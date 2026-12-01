"use client";
import React from "react";
import Image from "next/image";
import { motion } from "motion/react";

const Title = () => {
  return (
    <div className="relative h-[74px] w-[200px] sm:h-[96px] sm:w-[264px] select-none">
      <div className="origin-top-left scale-[0.74] sm:scale-100 relative h-[100px] w-[264px]">
        <motion.div
          className="absolute top-0 left-0"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 28 }}
        >
          <Image
            priority
            src="/logo1.svg"
            alt="Disc Logo"
            width={100}
            height={100}
          />
        </motion.div>
        <motion.div
          className="absolute top-7 left-16"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 30,
            delay: 0.14,
          }}
          whileHover={{ x: 5, transition: { duration: 0.18 } }}
        >
          <Image
            priority
            src="/logo2.svg"
            alt="deepcut"
            width={200}
            height={52}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default Title;
