// ═══════════════════════════════════════════════════════════
//  js/lib/storage.js  — Firebase Storage Upload Helpers
// ═══════════════════════════════════════════════════════════

import { getStorage, IS_DEMO } from "./firebase.js";
import { validate } from "./validator.js";

const ALLOWED_IMAGES = ["image/jpeg","image/png","image/webp","image/gif"];
const ALLOWED_DOCS   = ["application/pdf","application/msword",
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const ALLOWED_VIDEO  = ["video/mp4","video/quicktime","video/webm"];
const ALLOWED_AUDIO  = ["audio/mpeg","audio/wav","audio/ogg","audio/mp4"];

// Upload a user profile photo
export async function uploadProfilePhoto(uid, file, onProgress) {
  const err = validate.fileType(file, ALLOWED_IMAGES) || validate.fileSize(file, 5);
  if (err) throw new Error(err);
  return _upload(`profiles/${uid}/photo_${Date.now()}`, file, onProgress);
}

// Upload a cover/banner photo
export async function uploadCoverPhoto(uid, file, onProgress) {
  const err = validate.fileType(file, ALLOWED_IMAGES) || validate.fileSize(file, 5);
  if (err) throw new Error(err);
  return _upload(`covers/${uid}/cover_${Date.now()}`, file, onProgress);
}

// Upload a resource file (image, PDF, video, audio)
export async function uploadResourceFile(uid, file, onProgress) {
  const allAllowed = [...ALLOWED_IMAGES, ...ALLOWED_DOCS, ...ALLOWED_VIDEO, ...ALLOWED_AUDIO];
  let maxMB = 5;
  if (ALLOWED_VIDEO.includes(file.type))  maxMB = 200;
  else if (ALLOWED_DOCS.includes(file.type))  maxMB = 20;
  else if (ALLOWED_AUDIO.includes(file.type)) maxMB = 50;

  const err = validate.fileType(file, allAllowed) || validate.fileSize(file, maxMB);
  if (err) throw new Error(err);

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  return _upload(`resources/${uid}/${Date.now()}_${safeName}`, file, onProgress);
}

// Upload an event flyer image
export async function uploadEventFlyer(uid, file, onProgress) {
  const err = validate.fileType(file, ALLOWED_IMAGES) || validate.fileSize(file, 5);
  if (err) throw new Error(err);
  return _upload(`events/${uid}/flyer_${Date.now()}`, file, onProgress);
}

// Upload a church logo
export async function uploadChurchLogo(churchId, file, onProgress) {
  const err = validate.fileType(file, ALLOWED_IMAGES) || validate.fileSize(file, 5);
  if (err) throw new Error(err);
  return _upload(`churches/${churchId}/logo_${Date.now()}`, file, onProgress);
}

// ── Internal upload helper ───────────────────────────────────
async function _upload(path, file, onProgress) {
  if (IS_DEMO) {
    // Return a fake URL in demo mode so UI doesn't break
    return URL.createObjectURL(file);
  }
  const storage = getStorage();
  if (!storage) throw new Error("Firebase Storage not initialised.");
  const ref  = storage.ref(path);
  const task = ref.put(file);

  if (onProgress) {
    task.on("state_changed", snap => {
      const percent = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
      onProgress(percent);
    });
  }

  await task;
  return await ref.getDownloadURL();
}
