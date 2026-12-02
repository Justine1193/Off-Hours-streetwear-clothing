import { useId } from 'react'

/** Colour + size pickers, shared by the product page and the runway quick view. */
export default function ProductOptions({
  product,
  colorName,
  onColor,
  size,
  onSize,
  sizeError,
  onSizeGuide,
  sizeRef,
}) {
  const uid = useId()
  const color = product.colors.find((c) => c.name === colorName)
  const errorId = `${uid}-size-error`

  return (
    <>
      <fieldset className="picker">
        <legend>
          Colour: <strong>{color.name}</strong>
        </legend>
        <div className="swatches">
          {product.colors.map((c) => (
            <label key={c.name} className="swatch" title={c.name}>
              <input
                type="radio"
                name={`${uid}-color`}
                value={c.name}
                checked={c.name === colorName}
                onChange={() => onColor(c.name)}
              />
              <span className="swatch__chip" style={{ background: c.hex }} />
              <span className="visually-hidden">{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="picker" ref={sizeRef} tabIndex={-1} aria-describedby={sizeError ? errorId : undefined}>
        <legend className="picker__legend-row">
          <span>
            Size
            {size ? (
              <>
                : <strong>{size}</strong>
              </>
            ) : (
              ''
            )}
          </span>
          {onSizeGuide && (
            <button type="button" className="text-button" onClick={onSizeGuide}>
              Size guide
            </button>
          )}
        </legend>
        <div className="sizes">
          {product.sizes.map((s) => {
            const soldOut = product.soldOut.includes(s)
            return (
              <label key={s} className={`size ${soldOut ? 'size--out' : ''}`}>
                <input
                  type="radio"
                  name={`${uid}-size`}
                  value={s}
                  checked={size === s}
                  disabled={soldOut}
                  onChange={() => onSize(s)}
                />
                <span>{s}</span>
                {soldOut && <span className="visually-hidden"> (sold out)</span>}
              </label>
            )
          })}
        </div>
        {sizeError && (
          <p id={errorId} className="picker__error" role="alert">
            Pick a size first.
          </p>
        )}
      </fieldset>
    </>
  )
}
