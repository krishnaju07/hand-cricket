import { motion } from 'framer-motion'
import styles from './NumberButton.module.css'

export default function NumberButton({ number, onClick, disabled, isSelected, isOut }) {
  return (
    <motion.button
      className={`${styles.btn} ${isSelected ? styles.selected : ''} ${isOut ? styles.out : ''}`}
      onClick={() => !disabled && onClick(number)}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.08, y: -3 } : {}}
      whileTap={!disabled ? { scale: 0.90 } : {}}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
    >
      <span className={styles.num}>{number}</span>
      {isSelected && !isOut && (
        <motion.div
          className={styles.selectedGlow}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}
    </motion.button>
  )
}
