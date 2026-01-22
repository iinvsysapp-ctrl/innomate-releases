// import React, { useRef } from "react";

// export const useSound = (src, options = {}) => {
//  const soundRef = useRef(new Audio(src));

//  const start = () => {
//   console.log("triggering the sound buffer", src, soundRef);
//   if (soundRef.current) {
//    soundRef.current.currentTime = 0;
//    soundRef.current.loop = options.loop || false;
//    soundRef.current.volume = options.volume || 1.0;
//    soundRef.current.play().catch((error) => {
//     console.error("Error playing sound:", error);
//    });
//   }
//  };

//  const stop = () => {
//   if (soundRef.current) {
//    soundRef.current.pause();
//    soundRef.current.currentTime = 0;
//   }
//  };

//  return { start, stop };
// };

// calling method
// const { start, stop } = useSound(ALARM_SOUND, { loop: true, volume: 0.8 });

// export const createSound = (src, options = {}) => {
//  const audio = new Audio(src);

//  const start = () => {
//   console.log("Triggering the sound buffer", src);
//   audio.currentTime = 0;
//   audio.loop = options.loop || false;
//   audio.volume = options.volume || 1.0;
//   audio.play().catch((error) => {
//    console.error("Error playing sound:", error);
//   });
//  };

//  const stop = () => {
//   audio.pause();
//   audio.currentTime = 0;
//  };

//  return { start, stop };
// };

import { useRef } from "react";

export const useSound = (src, options = {}) => {
 const soundInstances = useRef([]);

 const start = () => {
  const newSound = new Audio(src);
  newSound.loop = options.loop || false;
  newSound.volume = options.volume || 1.0;

  const instanceId = Math.random().toString(36).substr(2, 9); // Generate a unique ID
  soundInstances.current.push({ id: instanceId, sound: newSound });

  newSound.currentTime = 0;
  newSound.play().catch((error) => {
   console.error("Error playing sound:", error);
  });

  return instanceId; // Return the instance ID for control
 };

 const stop = (id = null) => {
  if (id) {
   // Stop a specific instance
   const instanceIndex = soundInstances.current.findIndex((inst) => inst.id === id);
   console.log("buzzer instances creation ====>", instanceIndex);
   if (instanceIndex !== -1) {
    const { sound } = soundInstances.current[instanceIndex];
    sound.pause();
    sound.currentTime = 0;
    soundInstances.current.splice(instanceIndex, 1); // Remove from list
   }
  } else {
   // Stop all instances
   soundInstances.current.forEach(({ sound }) => {
    sound.pause();
    sound.currentTime = 0;
   });
   soundInstances.current = [];
  }
 };

 return { start, stop };
};
