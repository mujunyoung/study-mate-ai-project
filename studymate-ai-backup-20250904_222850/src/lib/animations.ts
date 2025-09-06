export const animations = {
  // Page transitions
  pageTransition: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: "easeInOut" }
  },

  // Fade animations
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 }
  },

  fadeInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3 }
  },

  // Slide animations
  slideInFromLeft: {
    initial: { x: -100, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: -100, opacity: 0 },
    transition: { type: "spring", stiffness: 300, damping: 30 }
  },

  slideInFromRight: {
    initial: { x: 100, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: 100, opacity: 0 },
    transition: { type: "spring", stiffness: 300, damping: 30 }
  },

  slideInFromBottom: {
    initial: { y: 100, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: 100, opacity: 0 },
    transition: { type: "spring", stiffness: 300, damping: 30 }
  },

  // Scale animations
  scaleIn: {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 },
    transition: { duration: 0.2 }
  },

  // Button interactions
  buttonTap: {
    whileTap: { scale: 0.95 },
    whileHover: { scale: 1.05 },
    transition: { type: "spring", stiffness: 400, damping: 17 }
  },

  // List animations
  listContainer: {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        delayChildren: 0.1,
        staggerChildren: 0.05
      }
    }
  },

  listItem: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, x: -100 },
    transition: { duration: 0.2 }
  },

  // Loading animations
  shimmer: {
    animate: {
      backgroundPosition: ["200% 0", "-200% 0"],
    },
    transition: {
      duration: 1.5,
      ease: "linear",
      repeat: Infinity,
    }
  },

  pulse: {
    animate: {
      opacity: [1, 0.5, 1],
    },
    transition: {
      duration: 1.5,
      ease: "easeInOut",
      repeat: Infinity,
    }
  },

  // Progress bar
  progressBar: {
    initial: { scaleX: 0 },
    animate: { scaleX: 1 },
    transition: { duration: 0.5, ease: "easeOut" }
  },

  // Skeleton loader
  skeleton: {
    animate: {
      opacity: [0.5, 1, 0.5],
      backgroundColor: [
        "rgba(156, 163, 175, 0.2)",
        "rgba(156, 163, 175, 0.4)",
        "rgba(156, 163, 175, 0.2)"
      ]
    },
    transition: {
      duration: 1.5,
      ease: "easeInOut",
      repeat: Infinity
    }
  }
}

// Gesture configurations
export const gestures = {
  swipeLeft: {
    drag: "x",
    dragConstraints: { left: -100, right: 0 },
    dragElastic: 0.2,
    onDragEnd: (event: any, info: any) => {
      if (info.offset.x < -50) {
        // Trigger swipe left action
        return true
      }
      return false
    }
  },

  swipeRight: {
    drag: "x",
    dragConstraints: { left: 0, right: 100 },
    dragElastic: 0.2,
    onDragEnd: (event: any, info: any) => {
      if (info.offset.x > 50) {
        // Trigger swipe right action
        return true
      }
      return false
    }
  },

  pullToRefresh: {
    drag: "y",
    dragConstraints: { top: 0, bottom: 100 },
    dragElastic: 0.5,
    onDragEnd: (event: any, info: any) => {
      if (info.offset.y > 60) {
        // Trigger refresh
        return true
      }
      return false
    }
  }
}

// Animation variants for complex animations
export const variants = {
  container: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  },

  item: {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  },

  modal: {
    hidden: { 
      opacity: 0,
      scale: 0.95,
      y: 20
    },
    visible: { 
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        duration: 0.3
      }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      y: 20,
      transition: {
        duration: 0.2
      }
    }
  },

  sidebar: {
    open: {
      x: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    },
    closed: {
      x: "-100%",
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    }
  },

  bottomSheet: {
    hidden: {
      y: "100%"
    },
    visible: {
      y: 0,
      transition: {
        type: "spring",
        damping: 30,
        stiffness: 300
      }
    }
  }
}