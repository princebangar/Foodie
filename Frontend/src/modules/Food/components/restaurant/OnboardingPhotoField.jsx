import { useEffect, useState } from "react"
import { Upload, X } from "lucide-react"
import { Label } from "@food/components/ui/label"
import { Button } from "@food/components/ui/button"

const srcOf = (v) => (typeof v === "string" ? v : v?.url || "")

function Thumb({ file, onRemove }) {
  const [src, setSrc] = useState(() => srcOf(file))
  useEffect(() => {
    if (!(file instanceof Blob)) {
      setSrc(srcOf(file))
      return undefined
    }
    const url = URL.createObjectURL(file)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  return (
    <div className="relative rounded-md overflow-hidden bg-gray-100 aspect-[4/3]">
      {src && <img src={src} alt="" className="w-full h-full object-cover" />}
      <button type="button" aria-label="Remove photo" onClick={onRemove} className="absolute top-1.5 right-1.5 bg-black/70 text-white rounded-full p-1">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

/** One photo (or several with `multiple`) of the partner form: upload button + preview with remove. */
export default function OnboardingPhotoField({ label, hint, required, value, onChange, onPick, multiple = false, max = 1 }) {
  const files = multiple ? value || [] : value ? [value] : []
  return (
    <div>
      <Label className="text-xs text-gray-700">
        {label}
        {required ? "*" : " (optional)"}
      </Label>
      {hint && <p className="text-[11px] text-gray-500 mt-0.5">{hint}</p>}
      {(!multiple || files.length < max) && (
        <Button
          type="button"
          variant="outline"
          className="mt-2 w-full text-xs"
          onClick={() => onPick((file) => file && onChange(multiple ? [...files, file].slice(0, max) : file))}
        >
          <Upload className="w-4 h-4 mr-1.5" /> {files.length && !multiple ? "Change" : "Upload"}
        </Button>
      )}
      {multiple && <p className="text-[11px] text-gray-500 mt-1">{files.length} of {max} added</p>}
      {files.length > 0 && (
        <div className={`mt-3 grid gap-3 ${multiple ? "grid-cols-3" : "grid-cols-1 max-w-xs"}`}>
          {files.map((file, i) => (
            <Thumb key={i} file={file} onRemove={() => onChange(multiple ? files.filter((_, x) => x !== i) : null)} />
          ))}
        </div>
      )}
    </div>
  )
}
