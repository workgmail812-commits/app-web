export { auth, database, storage } from "./client";

export {
  registerUser,
  loginUser,
  logoutUser,
  subscribeToAuthState,
} from "./auth";

export {
  getData,
  setData,
  updateData,
  deleteData,
  createData,
  subscribeToPath,
  ref,
  query,
  orderByChild,
  equalTo,
  limitToFirst,
  limitToLast,
  onValue,
} from "./database";

export {
  uploadFile,
  deleteFile,
} from "./storage";