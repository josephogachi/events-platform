"use client";

import { useState } from "react";
import { addPhoto } from "@/server/gallery-actions";

export function GalleryUpload({ eventId }: { eventId: string }) {
  const [message, setMessage] = useState("");

  async function upload(file: File) {
    setMessage("Uploading...");
    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), "image/jpeg", 0.8));
      const form = new FormData();
      form.set("photo", blob, "photo.jpg");
      await addPhoto(eventId, form);
      setMessage("Added.");
    } catch {
      setMessage("Could not upload. Try a JPG or PNG photo.");
    }
  }

  return (
    <label className="block space-y-2">
      <span>Add a photo</span>
      <input className="field" type="file" accept="image/*" onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) upload(file);
      }} />
      <span role="status">{message}</span>
    </label>
  );
}