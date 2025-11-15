"use client";
import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface PortalProps {
  children: ReactNode;
  isOpen: boolean;
  onClose?: () => void;
}

export default function Portal({ children, isOpen, onClose }: PortalProps) {
  const [mounted, setMounted] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => setMounted(true), []);

  // Handle animation states
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
    }
  }, [isOpen]);

  const handleAnimationEnd = () => {
    if (!isOpen) {
      setShouldRender(false);
    }
  };

  if (!mounted || !shouldRender) return null;

  return createPortal(
    <div 
      className={`fixed inset-0 backdrop-grayscale-100 z-[9998] flex items-center justify-center px-4 ${
        isOpen ? 'backdrop-animate-in' : 'backdrop-animate-out'
      }`}
      onMouseDown={onClose}
      onAnimationEnd={handleAnimationEnd}
    >
      {isOpen && children}
    </div>,
    document.body
  );
}