
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api';

interface ScaleGenerationRequest {
  constructName: string;
  description: string;
  scaleType: string;
  itemCount: number;
  reversedItemPercentage: number;
  style: string;
  difficulty: string;
  dimensions: string[];
}

interface ReportGenerationRequest {
  recordId?: number;
  studentId?: string;
  studentName?: string;
  scaleId?: string;
  scaleName?: string;
  reportType: string;
  totalScore?: number;
  standardScore?: number;
  dimensionScores?: string;
  severityLevel?: string;
  answers?: any[];
  history?: any[];
  language?: string;
}

interface AnomalyDetectionRequest {
  recordId?: number;
  studentId?: string;
  answers?: any[];
  totalScore?: number;
  dimensionScores?: string;
  history?: any[];
  scaleId?: string;
}

class PsiApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request&lt;T&gt;(
    endpoint: string,
    options: RequestInit = {}
  ): Promise&lt;T&gt; {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API request failed: ${response.status} - ${errorText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        return await response.json();
      }
      return {} as T;
    } catch (error: any) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // ==================== AI Scale Generation ====================
  async generateScale(request: ScaleGenerationRequest): Promise&lt;any&gt; {
    return this.request&lt;any&gt;('/psyassess/ai/scale/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async previewScale(request: ScaleGenerationRequest): Promise&lt;any&gt; {
    return this.request&lt;any&gt;('/psyassess/ai/scale/preview', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // ==================== AI Report Generation ====================
  async generateReport(request: ReportGenerationRequest): Promise&lt;any&gt; {
    return this.request&lt;any&gt;('/psyassess/ai/report/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // ==================== AI Anomaly Detection ====================
  async detectAnomaly(request: AnomalyDetectionRequest): Promise&lt;any&gt; {
    return this.request&lt;any&gt;('/psyassess/ai/anomaly/detect', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // ==================== Scale Management ====================
  async getAllScales(tenantId?: string): Promise&lt;any[]&gt; {
    const params = tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : '';
    return this.request&lt;any[]&gt;(`/psyassess/scale${params}`, {
      method: 'GET',
    });
  }

  async getScaleById(id: number): Promise&lt;any&gt; {
    return this.request&lt;any&gt;(`/psyassess/scale/${id}`, {
      method: 'GET',
    });
  }

  async createScale(scale: any): Promise&lt;any&gt; {
    return this.request&lt;any&gt;('/psyassess/scale', {
      method: 'POST',
      body: JSON.stringify(scale),
    });
  }

  async updateScale(id: number, scale: any): Promise&lt;any&gt; {
    return this.request&lt;any&gt;(`/psyassess/scale/${id}`, {
      method: 'PUT',
      body: JSON.stringify(scale),
    });
  }

  async deleteScale(id: number): Promise&lt;void&gt; {
    return this.request&lt;void&gt;(`/psyassess/scale/${id}`, {
      method: 'DELETE',
    });
  }

  // ==================== Health Check ====================
  async getHealth(): Promise&lt;{ status: string }&gt; {
    return this.request&lt;{ status: string }&gt;('/actuator/health', {
      method: 'GET',
    });
  }
}

export const psiApi = new PsiApiClient(API_BASE_URL);
export default psiApi;
