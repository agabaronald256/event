import { getLogger } from './logger';
import QRCode from 'qrcode';

const log = getLogger('qrCode.ts');

export const generateQRCode = async (data: string): Promise<string> => {
  try {
    // Generate QR code as data URL
    const qrCodeDataURL = await QRCode.toDataURL(data, {
      errorCorrectionLevel: 'M',
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });
    
    return qrCodeDataURL;
  } catch (error) {
    log.error('QR Code generation error', { error });
    throw new Error('Failed to generate QR code');
  }
};

export const generateQRCodeBuffer = async (data: string): Promise<Buffer> => {
  try {
    const buffer = await QRCode.toBuffer(data, {
      errorCorrectionLevel: 'M',
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });
    
    return buffer;
  } catch (error) {
    log.error('QR Code buffer generation error', { error });
    throw new Error('Failed to generate QR code buffer');
  }
};

export const verifyQRCode = (qrData: string): any => {
  try {
    return JSON.parse(qrData);
  } catch (error) {
    throw new Error('Invalid QR code data');
  }
};