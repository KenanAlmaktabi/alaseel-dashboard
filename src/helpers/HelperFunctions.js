import {scaleOrdinal} from "d3-scale";
import {schemeCategory10} from "d3-scale-chromatic";

export const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

export async function getImageFileFromUrl(imageUrl) {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    return new File([blob], 'image.jpg', { type: blob.type });
}

export const colorOptions = [
    { value: 'Red', label: 'أحمر' },
    { value: 'Blue', label: 'أزرق' },
    { value: 'Green', label: 'أخضر' },
    { value: 'Black', label: 'أسود' },
    { value: 'White', label: 'أبيض' },
    { value: 'Grey', label: 'رمادي' },
    { value: 'Yellow', label: 'أصفر' },
    { value: 'Brown', label: 'بني' },
    { value: 'Purple', label: 'بنفسجي' },
    { value: 'Pink', label: 'وردي' },
];

export const extractErrorMessages = (errorResponse) => {
    const errors = [];

    function extractMessages(obj) {
        if (typeof obj !== 'object' || obj === null) {
            return;
        }

      
        if (obj.response && obj.response.data) {
            const responseData = obj.response.data;

         
            if (responseData.message) {
                errors.push(responseData.message);
            }

         
            if (responseData.data && typeof responseData.data === 'object') {
                Object.values(responseData.data).forEach(value => {
                    if (typeof value === 'string') {
                        errors.push(value);
                    }
                });
            }

            return;
        }

      
        if ('message' in obj) {
            errors.push(obj.message);
        }
    }

    extractMessages(errorResponse);

    const uniqueErrors = [...new Set(errors)];

    if (uniqueErrors.length === 0) {
        return errorResponse.message || 'حدث خطأ غير معروف';
    } else if (uniqueErrors.length === 1) {
        return uniqueErrors[0];
    } else {
        return uniqueErrors.map((error, index) => `${index + 1}. ${error}`).join('\n');
    }
};

export const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-sy', {
        style: 'decimal',
        maximumFractionDigits: 0
    }).format(amount) + ' ل.س';
};