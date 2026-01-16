import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { IsabellaChat, IsabellaChatTrigger } from "./IsabellaChat";

export function ChatButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <IsabellaChat isOpen={isOpen} onClose={() => setIsOpen(false)} />
        )}
      </AnimatePresence>
      
      {!isOpen && (
        <IsabellaChatTrigger onClick={() => setIsOpen(true)} />
      )}
    </>
  );
}