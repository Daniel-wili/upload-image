/**
 * Composant : ImageUpload
 * Emplacement : components/ui/ImageUpload.tsx
 *
 * Usage :
 *   <ImageUpload value={imageFile} onChange={setImageFile} />
 *
 * Props :
 *   - value     : File | null               — fichier actuellement sélectionné
 *   - onChange  : (file: File | null) => void — callback au changement
 *   - label     : string   (optionnel)      — libellé affiché au-dessus
 *   - maxSizeMb : number   (optionnel, défaut 5) — taille max en Mo
 */

"use client"

import { useCallback, useEffect, useState } from "react"
import { useDropzone } from "react-dropzone"
import { ImagePlus, UploadCloud, X } from "lucide-react"

interface ImageUploadProps {
    value: File | null
    onChange: (file: File | null) => void
    label?: string
    maxSizeMb?: number
}

export default function UploadImage({
    value,
    onChange,
    label = "Image de couverture",
    maxSizeMb = 5,
}: ImageUploadProps) {
    const [preview, setPreview] = useState<string | null>(null)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)

    // Génère l'URL de prévisualisation quand le fichier change
    useEffect(() => {
        if (!value) { setPreview(null); return }
        const url = URL.createObjectURL(value)
        setPreview(url)
        return () => URL.revokeObjectURL(url) // libère la mémoire au démontage
    }, [value])

    const handleDrop = useCallback(
        (accepted: File[], rejected: any[]) => {
            setErrorMsg(null)
            if (rejected.length > 0) {
                const code = rejected[0].errors[0]?.code
                if (code === "file-too-large")
                    setErrorMsg(`Fichier trop lourd (max ${maxSizeMb} Mo).`)
                else if (code === "file-invalid-type")
                    setErrorMsg("Format non supporté. Utilisez JPG, PNG, WEBP ou GIF.")
                else
                    setErrorMsg("Fichier invalide.")
                return
            }
            if (accepted[0]) onChange(accepted[0])
        },
        [onChange, maxSizeMb]
    )

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: handleDrop,
        accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".gif"] },
        maxSize: maxSizeMb * 1024 * 1024,
        multiple: false,
    })

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label className="text-sm font-medium text-gray-700">{label}</label>
            )}

            {/* ── Aperçu ── */}
            {preview ? (
                <div className="relative w-full rounded-xl overflow-hidden border border-blue-300">
                    <img
                        src={preview}
                        alt="Aperçu"
                        className="w-full h-52 object-cover"
                    />
                    <button
                        type="button"
                        onClick={() => { onChange(null); setErrorMsg(null) }}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow transition-colors"
                        aria-label="Supprimer l'image"
                    >
                        <X size={16} />
                    </button>
                    <div className="px-3 py-2 text-xs text-blue-600 bg-blue-50 border-t border-blue-200 flex items-center gap-1">
                        <ImagePlus size={12} />
                        <span className="truncate">{value?.name}</span>
                        <span className="ml-auto shrink-0 text-blue-400">
                            {/* ({(value!.size / 1024 / 1024).toFixed(2)} Mo) */}
                            // ✅ Après — vérification optionnelle
                            {value ? `(${(value.size / 1024 / 1024).toFixed(2)} Mo)` : ""}
                        </span>
                    </div>
                </div>
            ) : (
                /* ── Zone de drop ── */
                <div
                    {...getRootProps()}
                    className={`
                        w-full h-40 rounded-xl border-2 border-dashed cursor-pointer
                        flex flex-col items-center justify-center gap-2 transition-colors
                        ${isDragActive
                            ? "border-blue-500 bg-blue-100 text-blue-600"
                            : "border-blue-300 bg-blue-50 text-blue-400 hover:border-blue-500 hover:bg-blue-100"
                        }
                    `}
                >
                    <input {...getInputProps()} />
                    <UploadCloud size={32} />
                    <p className="text-sm font-medium text-center px-4">
                        {isDragActive
                            ? "Déposez l'image ici..."
                            : "Glissez une image ou cliquez pour parcourir"}
                    </p>
                    <p className="text-xs text-blue-300">
                        JPG · PNG · WEBP · GIF — {maxSizeMb} Mo max
                    </p>
                </div>
            )}

            {errorMsg && (
                <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded px-3 py-1.5">
                    ⚠️ {errorMsg}
                </p>
            )}
        </div>
    )
}