
import React, { useState, useEffect } from 'react';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';

const ProductImg = ({ images = [] }) => {
    const [mainImg, setMainImg] = useState(images[0]?.url || '');

    useEffect(() => {
        setMainImg(images[0]?.url || '');
    }, [images]);

    return (
        <div className="flex flex-col sm:flex-row gap-5 w-full max-w-full">

            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-3 shrink-0">
                {images.map((img, index) => (
                    <button
                        key={img?.public_id || img?.url || index}
                        type="button"
                        onClick={() => setMainImg(img.url)}
                        className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${
                            mainImg === img.url
                                ? 'border-gray-800'
                                : 'border-gray-200'
                        }`}
                    >
                        <img
                            src={img.url}
                            alt={`Product ${index + 1}`}
                            className="w-full h-full object-contain"
                        />
                    </button>
                ))}
            </div>

            {/* Main Image */}
            <div className="flex-1 min-w-0">
                {mainImg && (
                    <Zoom>
                        <img
                            src={mainImg}
                            alt="Product"
                            className="w-full max-w-[450px] h-[420px] object-contain rounded-lg border shadow-md bg-white"
                        />
                    </Zoom>
                )}
            </div>

        </div>
    );
};

export default ProductImg;
