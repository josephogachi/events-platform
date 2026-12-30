"use client";

import { useState } from "react";
import { saveCover } from "@/server/photo-actions";

export function CoverUpload({ eventId }: { eventId: string }) {
  const [message, setMessage] = useState("");

  async function upload(file: File) {
    setMessage("Uploading...");
    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), "image/jpeg", 0.8));
      if (blob.size > 900_000) return setMessage("That photo is too detailed. Please choose another.");
      const form = new FormData();
      form.set("photo", blob, "cover.jpg");
      await saveCover(eventId, form);
      setMessage("Saved.");
    } catch {
      setMessage("Could not upload. Try a JPG or PNG photo.");
    }
  }

  return (
    <label className="block space-y-2">
      <span>Choose a photo</span>
      <input className="field" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      <span role="status">{message}</span>
    </label>
  );
}