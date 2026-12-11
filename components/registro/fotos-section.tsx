"use client";

import { useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { CheckIcon, PlusIcon, XIcon } from "@/components/ui/icons";
import { Illustration } from "@/components/ui/illustration";
import { cn } from "@/lib/cn";

export const MIN_PHOTOS = 3;
const MAX_PHOTOS = 8;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];

type Photo = { file: File; url: string };

export function FotosSection({ onCountChange }: { onCountChange?: (count: number) => void }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef(photos);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    onCountChange?.(photos.length);
  }, [photos.length, onCountChange]);

  useEffect(() => {
    return () => photosRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
  }, []);

  function commit(next: Photo[]) {
    setPhotos(next);
    const input = inputRef.current;
    if (!input) return;
    const transfer = new DataTransfer();
    next.forEach(({ file }) => transfer.items.add(file));
    input.files = transfer.files;
  }

  function addFiles(files: File[]) {
    const accepted: Photo[] = [];
    let message: string | null = null;

    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type) || file.size > MAX_BYTES) {
        message = "Solo JPG o PNG de hasta 10 MB.";
      } else if (photos.length + accepted.length >= MAX_PHOTOS) {
        message = `Puedes subir hasta ${MAX_PHOTOS} fotos.`;
      } else {
        accepted.push({ file, url: URL.createObjectURL(file) });
      }
    }

    setError(message);
    commit([...photos, ...accepted]);
  }

  function removePhoto(photo: Photo) {
    URL.revokeObjectURL(photo.url);
    setError(null);
    commit(photos.filter((p) => p !== photo));
  }

  function openPicker() {
    inputRef.current?.click();
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave(e: DragEvent) {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  }

  const ready = photos.length >= MIN_PHOTOS;

  return (
    <Card>
      <CardHeader
        title="Fotos del lugar"
        description={
          <>
            <span className="hidden md:inline">Las fotos nos ayudan a comprobar que el negocio existe.</span>
            <span className="md:hidden">Mínimo {MIN_PHOTOS}: fachada, cocina y mesas.</span>
          </>
        }
      />

      <input
        ref={inputRef}
        type="file"
        name="fotos"
        multiple
        accept={ACCEPTED_TYPES.join(",")}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(e) => addFiles(Array.from(e.target.files ?? []))}
      />

      <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
        {photos.length === 0 ? (
          <div
            className={cn(
              "flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8",
              dragging ? "border-brand bg-brand-soft" : "border-input",
            )}
          >
            <Illustration name="camara" size={72} />
            <h3 className="text-lg font-semibold text-ink">Sube fotos de tu local</h3>
            <p className="max-w-[26rem] text-sm text-muted">
              Agrega al menos {MIN_PHOTOS} fotos: fachada, cocina o comal y área de mesas. JPG o PNG de hasta 10 MB.
            </p>
            <Button variant="outline" onClick={openPicker}>
              Seleccionar de mi biblioteca
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex flex-wrap gap-2">
              {photos.map((photo, index) => (
                <li key={photo.url} className="relative size-[104px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={`Foto ${index + 1}: ${photo.file.name}`}
                    className="size-full rounded-xl border border-line bg-background object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(photo)}
                    aria-label={`Quitar foto ${index + 1}`}
                    className="absolute right-1.5 top-1.5 inline-flex size-6 items-center justify-center rounded-full bg-ink/70 text-white transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <XIcon className="size-3.5" />
                  </button>
                </li>
              ))}
              {photos.length < MAX_PHOTOS && (
                <li>
                  <button
                    type="button"
                    onClick={openPicker}
                    className={cn(
                      "flex size-[104px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-sm text-slate-600 transition-colors",
                      "hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                      dragging ? "border-brand bg-brand-soft" : "border-slate-300",
                    )}
                  >
                    <PlusIcon className="size-5 text-slate-500" />
                    Agregar
                  </button>
                </li>
              )}
            </ul>
            <p
              aria-live="polite"
              className={cn("mt-4 flex items-center gap-2 text-sm", ready ? "text-success" : "text-muted")}
            >
              {ready && <CheckIcon />}
              {ready ? `${photos.length} fotos listas` : `${photos.length} de ${MIN_PHOTOS} fotos mínimas`}
            </p>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-brand">
          {error}
        </p>
      )}
    </Card>
  );
}
