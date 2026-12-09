
import { useState } from 'react';
import '../../../styles/inventory/inventory.css';
import '../../../styles/inventory/ProductImage.css';

const API_URL = 'http://localhost:3000';

export default function ProductImage({ product, size = 'normal' }) {
  const [failedImage, setFailedImage] = useState('');
  const { image, name } = product;

  const sizeClass = size === 'large' ? ' product-image--large' : '';

  // Las imágenes nuevas se cargan desde el backend.
  // Las imágenes anteriores siguen cargándose desde public/img.
  const imageSrc = image?.startsWith('/uploads/')
    ? `${API_URL}${image}`
    : `${import.meta.env.BASE_URL}img/${image}`;

  if (image && failedImage !== image) {
    return (
      <img
        className={`product-image${sizeClass}`}
        src={imageSrc}
        alt=""
        loading="lazy"
        onError={() => setFailedImage(image)}
      />
    );
  }

  return (
    <span
      className={`product-image product-image--empty${sizeClass}`}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
