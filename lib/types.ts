export interface InvoiceRequest {
  message: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  total: string;
  pdfUrl: string;
  pdfBase64: string;
  html: string;
}

export interface InvoiceResponse {
  success: boolean;
  message: string;
  data?: InvoiceData;
  error?: string;
}

export interface InvoiceHistoryItem {
  id: string;
  invoiceNumber: string;
  total: string;
  pdfUrl: string;
  createdAt: string;
  request: string;
}
