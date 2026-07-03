'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';

export default function OverlayPage({ params }: { params: { creatorId: string } }) {
  const [currentAlert, setCurrentAlert] = useState<any>(null);

  useEffect(() => {
    const socket: Socket = io(process.env.NEXT_PUBLIC_WS_URL + '/overlay', {
      query: { creatorId: params.creatorId },
    });

    socket.on('new-alert', (payload: any) => {
      setCurrentAlert(payload);
      setTimeout(() => setCurrentAlert(null), 8000); // Hide after 8 seconds
    });

    return () => { socket.disconnect(); };
  }, [params.creatorId]);

  return (
    <div className="w-screen h-screen overflow-hidden flex items-end justify-center pb-24">
      <AnimatePresence>
        {currentAlert && (
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -50, opacity: 0, filter: 'blur(10px)' }}
            className="relative flex items-center gap-6 bg-black/50 backdrop-blur-md border border-purple-500/30 p-6 rounded-3xl"
          >
            <div className="flex flex-col">
              <h1 className="text-3xl font-extrabold text-purple-400">
                {currentAlert.viewerName}
              </h1>
              <h2 className="text-2xl font-bold text-amber-400">
                Donated ₹{currentAlert.amount}
              </h2>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}