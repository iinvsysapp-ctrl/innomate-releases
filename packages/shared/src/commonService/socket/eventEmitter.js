/**
 * Event Emitter for socket events
 * Shared across all platforms
 */
import EventEmitter from "eventemitter3";

const socketEventEmitter = new EventEmitter();

export default socketEventEmitter;
export { socketEventEmitter };
