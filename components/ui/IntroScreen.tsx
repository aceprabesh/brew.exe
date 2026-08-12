'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useRoom } from '@/context/RoomContext'

export default function IntroScreen() {
  const { roomState, setIntroComplete } = useRoom()

  return (
    <AnimatePresence>
      {!roomState.introComplete && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1612]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.div
              className="font-mono text-2xl md:text-3xl text-[#F5EFE6] tracking-wider mb-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              .brew.exe
            </motion.div>

            <motion.div
              className="font-sans text-sm text-[#9C8B7A] tracking-wide mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              coffee. music. pause.
            </motion.div>

            <motion.button
              onClick={() => setIntroComplete(true)}
              className="px-8 py-3 bg-[#3D3225] hover:bg-[#4D4235] text-[#E8DCC4] rounded-full font-sans text-sm tracking-wider transition-colors duration-300"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.8 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Start Brewing
            </motion.button>

            <motion.div
              className="mt-16 font-sans text-xs text-[#6C5B4A] italic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 1.0 }}
            >
              A little space to slow down.
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
