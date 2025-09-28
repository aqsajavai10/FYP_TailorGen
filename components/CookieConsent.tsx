"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookie_consent", "accepted");
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.5 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white shadow-lg md:flex md:items-center md:justify-between sm:p-6"
        >
          <div className="flex items-center space-x-4">
            <img src="/cookie.png" alt="Cookie" className="w-12 h-12" />
            <div>
              <p className="text-lg font-semibold text-gray-800">We use cookies</p>
              <p className="text-sm text-gray-600">
                This website uses cookies to ensure you get the best experience on our website.
              </p>
            </div>
          </div>
          <div className="flex justify-end mt-4 md:mt-0">
            <button
              onClick={handleAccept}
              className="px-6 py-2 text-white bg-orange-600 rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              ACCEPT
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 