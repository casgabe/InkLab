export function clamp(number, min, max){   
    return Math.min(Math.max(number, min), max);
}

export function hexToRGBA(hexCode, alpha = 1){
    const hex = hexCode.replace('#', '');

    if(hex.length === 3){
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }

    const r = parseInt(hex.substring(0,2), 16),
          g = parseInt(hex.substring(2,4), 16),
          b = parseInt(hex.substring(4,6), 16);

    if (alpha > 1 && alpha <= 100){
        alpha = alpha / 100;
    }

    return 'rgb('+r+','+g+','+b+')';
}