import { motion } from 'motion/react';
import { motionTokens } from '../../lib/motion/tokens';

export function Reveal({ children, delay = 0, distance = motionTokens.distance.standard, className, style }) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0.85, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: motionTokens.duration.reveal,
        delay,
        ease: motionTokens.easing.standard,
      }}
    >
      {children}
    </motion.div>
  );
}
