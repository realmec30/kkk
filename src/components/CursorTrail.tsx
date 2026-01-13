"use client";

import { useState, useEffect, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMousePosition } from "@/hooks/useMousePosition";

interface TrailSymbol {
    id: number;
    x: number;
    y: number;
}

const Symbol = memo(function Symbol({ x, y }: { x: number; y: number }) {
    return (
        <motion.div
            initial={{ opacity: 1, scale: 1.2 }}
            animate={{ opacity: 0, scale: 0.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="fixed pointer-events-none select-none z-50"
            style={{
                left: x - 25,
                top: y - 25,
                willChange: "transform, opacity",
            }}
        >
            <div className="flex flex-col items-center gap-0.5">
                <span className="text-4xl text-yellow-400 drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]">
                    ☭
                </span>
                <span className="text-xs font-bold text-yellow-400 tracking-widest drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]">
                    KKK
                </span>
            </div>
        </motion.div>
    );
});

export default function CursorTrail() {
    const mousePosition = useMousePosition();
    const [trail, setTrail] = useState<TrailSymbol[]>([]);
    const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const distance = Math.sqrt(
            Math.pow(mousePosition.x - lastPosition.x, 2) +
            Math.pow(mousePosition.y - lastPosition.y, 2)
        );

        // Only add a new symbol if mouse moved at least 30px
        if (distance > 30 && mousePosition.x !== 0 && mousePosition.y !== 0) {
            const newSymbol: TrailSymbol = {
                id: Date.now(),
                x: mousePosition.x,
                y: mousePosition.y,
            };

            setTrail((prev) => [...prev.slice(-15), newSymbol]); // Keep max 15 symbols
            setLastPosition(mousePosition);
        }
    }, [mousePosition, lastPosition]);

    // Cleanup old symbols
    useEffect(() => {
        const cleanup = setInterval(() => {
            setTrail((prev) => prev.filter((s) => Date.now() - s.id < 1500));
        }, 100);

        return () => clearInterval(cleanup);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {/* Trail symbols */}
            <AnimatePresence>
                {trail.map((symbol) => (
                    <Symbol key={symbol.id} x={symbol.x} y={symbol.y} />
                ))}
            </AnimatePresence>

            {/* Main Cursor Symbol */}
            {mousePosition.x !== 0 && mousePosition.y !== 0 && (
                <div
                    className="fixed pointer-events-none select-none"
                    style={{
                        left: mousePosition.x - 20,
                        top: mousePosition.y - 20,
                        transform: "translate3d(0, 0, 0)",
                    }}
                >
                    <div className="flex flex-col items-center gap-0.5">
                        <span className="text-4xl text-yellow-400 drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]">
                            ☭
                        </span>
                        <span className="text-xs font-bold text-yellow-400 tracking-widest drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]">
                            KKK
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
