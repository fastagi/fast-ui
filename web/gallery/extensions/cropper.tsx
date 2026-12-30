import { useState } from 'react'
import { Cropper } from '@/components/fastui/visuals'

export function Example({ en = false } = {}) {
  const [image, setImage] = useState('')
  const art =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="270" height="152" viewBox="0 0 270 152"><rect width="270" height="152" fill="#dfebef"/><circle cx="181" cy="51" r="24" fill="#f3b77f"/><path d="M0 94 82 48 270 137V152H0" fill="#93b9bd"/><path d="M0 145 179 78 270 105V152H0" fill="#417581"/><path d="M0 93 178 152H0" fill="#244858"/></svg>',
    )
  return (
    <div className="fu-stack">
      <Cropper
        src={art}
        alt={en ? 'Hills' : '山峦'}
        label={en ? 'Zoom' : '缩放'}
        save={en ? 'Crop' : '裁剪'}
        onCrop={(blob) => {
          const reader = new FileReader()
          reader.onload = () => setImage(String(reader.result))
          reader.readAsDataURL(blob)
        }}
      />
      {image && <img src={image} alt={en ? 'Crop' : '裁剪'} width={100} />}
    </div>
  )
}
