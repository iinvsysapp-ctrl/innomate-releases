// Socket instance is managed by InstantSocketIntialize.js (socketIntialize_Func).
// This module re-exports the shared EventEmitter so legacy consumers get a
// compatible interface without running a second socket connection.
export { default } from "./eventEmitterStore";
