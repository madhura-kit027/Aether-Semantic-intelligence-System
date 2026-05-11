import React, { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { motion, AnimatePresence } from "motion/react";

interface Cursor {
  id: string;
  x: number;
  y: number;
  name: string;
  color: string;
}

export default function CollaborationLayer() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [cursors, setCursors] = useState<Record<string, Cursor>>({});
  const [presence, setPresence] = useState<any[]>([]);

  useEffect(() => {
    const s = io();
    setSocket(s);

    const userName = `Node-${Math.floor(Math.random() * 1000)}`;
    const userColor = `hsl(${Math.random() * 360}, 70%, 60%)`;

    s.emit("presence:join", { name: userName, color: userColor });

    s.on("presence:update", (data) => setPresence(data));
    
    s.on("cursor:update", (data) => {
      setCursors(prev => ({ ...prev, [data.id]: data }));
    });

    const handleMouseMove = (e: MouseEvent) => {
      s.emit("cursor:move", { 
        x: (e.clientX / window.innerWidth) * 100, 
        y: (e.clientY / window.innerHeight) * 100,
        name: userName,
        color: userColor
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      s.disconnect();
    };
  }, []);

  return (
    <>
      {/* Presence indicators removed as requested */}

      {/* Shared Cursors */}
      <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        {Object.values(cursors).map((cursor) => (
          <motion.div
            key={cursor.id}
            className="absolute flex flex-col items-start gap-1"
            animate={{ 
              left: `${cursor.x}%`, 
              top: `${cursor.y}%` 
            }}
            transition={{ type: "spring", damping: 30, stiffness: 200 }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill={cursor.color}
              stroke="white"
              strokeWidth="2"
              className="drop-shadow-lg"
            >
              <path d="M5.653 3.123l13.561 6.781a1.5 1.5 0 01.127 2.628l-5.184 2.827 2.827 5.184a1.5 1.5 0 01-2.628.127L7.575 7.11 3.123 5.653a1.5 1.5 0 01.127-2.628L5.653 3.123z" />
            </svg>
            <span 
              className="text-[10px] px-1.5 rounded-sm font-bold text-white shadow-lg whitespace-nowrap"
              style={{ backgroundColor: cursor.color }}
            >
              {cursor.name}
            </span>
          </motion.div>
        ))}
      </div>
    </>
  );
}
