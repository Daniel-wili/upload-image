"use client"

import { useState } from "react"
import UploadImage from "@/components/UploadImage"

export default function Page() {
    const [imageFile, setImageFile] = useState<File | null>(null)

    return (
        <div>
            <UploadImage value={imageFile} onChange={setImageFile} />
        </div>
    )
}