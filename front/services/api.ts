// API服务封装，用于调用后端API

export class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:8080') {
    this.baseUrl = baseUrl;
  }

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('psycheai_token');
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  // 获取构念建议
  async getConstructSuggestions() {
    try {
      const response = await fetch(`${this.baseUrl}/api/ai/construct-suggestions`, {
        headers: this.getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error('Failed to get construct suggestions');
      }
      return await response.json();
    } catch (error) {
      console.error('Error getting construct suggestions:', error);
      throw error;
    }
  }

  // 批量生成量表项目
  async generateBatch(config: any, batchIndex: number, batchSize: number) {
    try {
      const requestBody = {
        targetConstruct: config.targetConstruct,
        style: config.style,
        difficulty: config.difficulty,
        reversedRatio: config.reversedRatio || 20,
        batchIndex,
        batchSize
      };

      const response = await fetch(`${this.baseUrl}/api/ai/generate-batch`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error('Failed to generate batch items');
      }

      return await response.json();
    } catch (error) {
      console.error('Error generating batch items:', error);
      throw error;
    }
  }

  // 生成报告
  async generateReport(data: any) {
    try {
      const requestBody = {
        scaleName: data.targetConstruct,
        scores: data.scores,
        percentiles: data.percentiles,
        sessionInfo: data.sessionInfo
      };

      const response = await fetch(`${this.baseUrl}/api/ai/generate-report`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      return await response.json();
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }

  // 保存量表
  async saveScale(scale: any) {
    try {
      const response = await fetch(`${this.baseUrl}/api/scales`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(scale)
      });

      if (!response.ok) {
        throw new Error('Failed to save scale');
      }

      return await response.json();
    } catch (error) {
      console.error('Error saving scale:', error);
      throw error;
    }
  }

  // 获取量表列表
  async getScales() {
    try {
      const response = await fetch(`${this.baseUrl}/api/scales`, {
        headers: this.getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error('Failed to get scales');
      }
      return await response.json();
    } catch (error) {
      console.error('Error getting scales:', error);
      throw error;
    }
  }

  // 获取量表详情
  async getScaleById(id: string) {
    try {
      const response = await fetch(`${this.baseUrl}/api/scales/${id}`, {
        headers: this.getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error('Failed to get scale');
      }
      return await response.json();
    } catch (error) {
      console.error('Error getting scale:', error);
      throw error;
    }
  }

  // 更新量表
  async updateScale(scale: any) {
    try {
      const response = await fetch(`${this.baseUrl}/api/scales/${scale.id}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(scale)
      });

      if (!response.ok) {
        throw new Error('Failed to update scale');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating scale:', error);
      throw error;
    }
  }

  // 删除量表
  async deleteScale(id: string) {
    try {
      const response = await fetch(`${this.baseUrl}/api/scales/${id}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Failed to delete scale');
      }

      return true;
    } catch (error) {
      console.error('Error deleting scale:', error);
      throw error;
    }
  }

  // 创建评估会话
  async createSession(session: any) {
    try {
      const response = await fetch(`${this.baseUrl}/api/sessions`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(session)
      });

      if (!response.ok) {
        throw new Error('Failed to create session');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  }

  // 获取评估会话列表
  async getSessions() {
    try {
      const response = await fetch(`${this.baseUrl}/api/sessions`, {
        headers: this.getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error('Failed to get sessions');
      }
      return await response.json();
    } catch (error) {
      console.error('Error getting sessions:', error);
      throw error;
    }
  }

  // 根据量表ID获取评估会话
  async getSessionsByScaleId(scaleId: string) {
    try {
      const response = await fetch(`${this.baseUrl}/api/sessions/scale/${scaleId}`, {
        headers: this.getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error('Failed to get sessions by scale id');
      }
      return await response.json();
    } catch (error) {
      console.error('Error getting sessions by scale id:', error);
      throw error;
    }
  }

  // 获取单个评估会话
  async getSessionById(id: string) {
    try {
      const response = await fetch(`${this.baseUrl}/api/sessions/${id}`, {
        headers: this.getAuthHeaders()
      });
      if (!response.ok) {
        throw new Error('Failed to get session');
      }
      return await response.json();
    } catch (error) {
      console.error('Error getting session:', error);
      throw error;
    }
  }

  // 更新评估会话
  async updateSession(session: any) {
    try {
      const response = await fetch(`${this.baseUrl}/api/sessions/${session.id}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(session)
      });

      if (!response.ok) {
        throw new Error('Failed to update session');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating session:', error);
      throw error;
    }
  }

  // 删除评估会话
  async deleteSession(id: string) {
    try {
      const response = await fetch(`${this.baseUrl}/api/sessions/${id}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      });

      if (!response.ok) {
        throw new Error('Failed to delete session');
      }

      return true;
    } catch (error) {
      console.error('Error deleting session:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();
