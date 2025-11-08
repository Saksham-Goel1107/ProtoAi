"use client";

import React from "react";

interface HeaderProps {
  userName: string;
}

const Header: React.FC<HeaderProps> = ({ userName }) => (
  <div className="flex flex-col items-center mt-2 sm:mt-3">
    <div className="rounded-full w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-green-400 to-lime-300 flex items-center justify-center shadow-md">
      <div className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full bg-white/20" />
    </div>
    <h1 className="text-xl sm:text-2xl md:text-3xl font-poppins font-semibold text-white mt-2 sm:mt-3 text-center">
      {userName ? `Good evening, ${userName}` : "Welcome"}
    </h1>
    <p className="text-base sm:text-lg md:text-xl text-gray-300 text-center mt-1 font-inter">
      Can I help you with anything?
    </p>
    <p className="text-xs text-gray-500 mt-1 text-center font-inter px-4">
      Choose a prompt below or write your own to start chatting with ThinkAI
    </p>
  </div>
);

export default Header;
