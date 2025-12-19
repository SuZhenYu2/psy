
import { PsychometricScale, AssessmentSession } from '../types';
import { apiService } from './api';

const FILE_NAME = 'PsycheAI_Vault_v1.json';

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  type: 'info' | 'warning' | 'error';
}

export interface UserProfile {
  name: string;
  email: string;
  picture: string;
  id: string;
  isGuest?: boolean;
}

interface VaultData {
  scales: PsychometricScale[];
  results: AssessmentSession[];
  auditLogs: AuditEntry[];
}

class DriveBackend {
  private accessToken: string | null = null;
  private fileId: string | null = null;
  private cachedData: VaultData = { scales: [], results: [], auditLogs: [] };
  private user: UserProfile | null = null;
  private isInitialized = false;
  
  private onSyncStatusChange: (status: 'disconnected' | 'connecting' | 'synced' | 'error') => void = () => {};
  private onUserChange: (user: UserProfile | null) => void = () => {};

  setCallbacks(
    syncCb: (status: 'disconnected' | 'connecting' | 'synced' | 'error') => void,
    userCb: (user: UserProfile | null) => void
  ) {
    this.onSyncStatusChange = syncCb;
    this.onUserChange = userCb;
  }

  async initIdentity() {
    if (this.isInitialized) return;
    
    // 检查本地是否有保存的token
    const token = localStorage.getItem('psycheai_token');
    if (token) {
      try {
        // 这里可以添加验证token的逻辑
        // 暂时跳过，直接初始化完成
      } catch (error) {
        console.error('Token validation failed:', error);
        localStorage.removeItem('psycheai_token');
      }
    }
    
    this.isInitialized = true;
  }

  loginAsGuest() {
    this.user = {
      name: '访客研究员',
      email: 'guest@psycheai.local',
      picture: 'https://api.dicebear.com/7.x/bottts/svg?seed=guest',
      id: 'guest_user_mode',
      isGuest: true
    };
    this.onUserChange(this.user);
    this.onSyncStatusChange('disconnected');
    this.log('GUEST_LOGIN', '用户以访客身份进入系统，数据仅保存在本地。');
    this.backupLocal();
  }

  async register(email: string, password: string, username: string) {
    try {
      // 调用后端注册API
      const response = await fetch('http://localhost:8080/api/user/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password,
          username
        })
      });

      if (!response.ok) {
        throw new Error('注册失败');
      }

      const userData = await response.json();
      
      // 注册成功后自动登录
      await this.login(email, password);
    } catch (error) {
      console.error('Register failed:', error);
      throw error;
    }
  }

  async login(email: string, password: string) {
    try {
      // 调用后端登录API
      const response = await fetch('http://localhost:8080/api/user/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      if (!response.ok) {
        throw new Error('登录失败，请检查邮箱和密码');
      }

      const loginResponse = await response.json();
      
      // 保存token到本地存储
      localStorage.setItem('psycheai_token', loginResponse.token);
      
      // 设置用户信息
      this.user = {
        name: loginResponse.user.username,
        email: loginResponse.user.email,
        picture: `https://api.dicebear.com/7.x/bottts/svg?seed=${loginResponse.user.id}`,
        id: loginResponse.user.id.toString()
      };
      
      this.onUserChange(this.user);
      this.onSyncStatusChange('disconnected');
      await this.log('LOGIN', `用户 ${this.user.name} 登录成功`);
      this.backupLocal();
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async connectDrive() {
    if (this.user?.isGuest) {
      alert("访客模式不支持云端同步，请使用账号登录。");
      return;
    }

    // 暂时禁用Google Drive同步功能
    this.onSyncStatusChange('synced');
  }

  private async initVault() {
    try {
      const query = encodeURIComponent(`name = '${FILE_NAME}' and trashed = false`);
      const response = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}`, {
        headers: { Authorization: `Bearer ${this.accessToken}` }
      });
      const result = await response.json();

      if (result.files && result.files.length > 0) {
        this.fileId = result.files[0].id;
        await this.pull();
      } else {
        await this.push();
      }
    } catch (e) {
      console.error("Vault init error", e);
      this.onSyncStatusChange('error');
    }
  }

  private async pull() {
    if (!this.fileId || !this.accessToken) return;
    try {
      const response = await fetch(`https://www.googleapis.com/drive/v3/files/${this.fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${this.accessToken}` }
      });
      const data = await response.json();
      this.cachedData = data;
      this.backupLocal();
    } catch (e) {
      console.error("Data pull failed", e);
    }
  }

  private async push() {
    if (!this.accessToken) return;

    const metadata = { name: FILE_NAME, mimeType: 'application/json' };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', new Blob([JSON.stringify(this.cachedData)], { type: 'application/json' }));

    let url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
    let method = 'POST';

    if (this.fileId) {
      url = `https://www.googleapis.com/upload/drive/v3/files/${this.fileId}?uploadType=multipart`;
      method = 'PATCH';
    }

    try {
      const response = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${this.accessToken}` },
        body: form
      });
      const result = await response.json();
      if (!this.fileId) this.fileId = result.id;
    } catch (e) {
      console.error("Data push failed", e);
    }
  }

  async getScales(): Promise<PsychometricScale[]> {
    try {
      // 优先使用后端API获取量表数据
      const apiScales = await apiService.getScales();
      this.cachedData.scales = apiScales;
      return apiScales;
    } catch (error) {
      console.error('Error fetching scales from API, falling back to local storage:', error);
      // 失败时回退到本地存储
      const local = localStorage.getItem(`psyche_backup_${this.user?.id || 'guest'}`);
      const localData = local ? JSON.parse(local).scales : [];
      
      if (!this.accessToken) return localData;
      return this.cachedData.scales.length > 0 ? this.cachedData.scales : localData;
    }
  }

  async saveScale(scale: PsychometricScale): Promise<void> {
    try {
      // 保存到后端API
      const updatedScale = scale.id ? 
        await apiService.updateScale(scale) : 
        await apiService.saveScale(scale);
      
      // 更新本地缓存
      const index = this.cachedData.scales.findIndex(s => s.id === updatedScale.id);
      if (index >= 0) {
        this.cachedData.scales[index] = { ...updatedScale, createdAt: new Date().toISOString() };
      } else {
        this.cachedData.scales.unshift(updatedScale);
      }
      
      await this.log('SAVE_SCALE', `存储量表资产: ${updatedScale.name}`);
      if (this.accessToken) await this.push();
      this.backupLocal();
    } catch (error) {
      console.error('Error saving scale to API, falling back to local storage:', error);
      // 失败时回退到本地存储
      const index = this.cachedData.scales.findIndex(s => s.id === scale.id);
      if (index >= 0) {
        this.cachedData.scales[index] = { ...scale, createdAt: new Date().toISOString() };
      } else {
        this.cachedData.scales.unshift(scale);
      }
      await this.log('SAVE_SCALE_LOCAL', `本地存储量表资产: ${scale.name}`);
      if (this.accessToken) await this.push();
      this.backupLocal();
    }
  }

  async deleteScale(id: string): Promise<void> {
    try {
      // 通过API删除量表
      await apiService.deleteScale(id);
      
      // 更新本地缓存
      this.cachedData.scales = this.cachedData.scales.filter(s => s.id !== id);
      await this.log('DELETE_SCALE', `删除了量表资产 (ID: ${id})`, 'warning');
      if (this.accessToken) await this.push();
      this.backupLocal();
    } catch (error) {
      console.error('Error deleting scale from API, falling back to local storage:', error);
      // 失败时回退到本地存储
      this.cachedData.scales = this.cachedData.scales.filter(s => s.id !== id);
      await this.log('DELETE_SCALE_LOCAL', `本地删除量表资产 (ID: ${id})`, 'warning');
      if (this.accessToken) await this.push();
      this.backupLocal();
    }
  }

  async saveResult(session: AssessmentSession): Promise<void> {
    this.cachedData.results.unshift(session);
    await this.log('SAVE_RESULT', `记录测评会话结果`);
    if (this.accessToken) await this.push();
    this.backupLocal();
  }

  async getAuditLogs(): Promise<AuditEntry[]> {
    const local = localStorage.getItem(`psyche_backup_${this.user?.id || 'guest'}`);
    const localLogs = local ? JSON.parse(local).auditLogs : [];
    return this.cachedData.auditLogs.length > 0 ? this.cachedData.auditLogs : localLogs;
  }

  private async log(action: string, details: string, type: AuditEntry['type'] = 'info'): Promise<void> {
    const entry: AuditEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      action,
      details,
      type
    };
    this.cachedData.auditLogs.unshift(entry);
    this.cachedData.auditLogs = this.cachedData.auditLogs.slice(0, 100);
  }

  private backupLocal() {
    localStorage.setItem(`psyche_backup_${this.user?.id || 'guest'}`, JSON.stringify(this.cachedData));
  }

  logout() {
    this.accessToken = null;
    this.user = null;
    this.fileId = null;
    this.cachedData = { scales: [], results: [], auditLogs: [] };
    this.onUserChange(null);
    this.onSyncStatusChange('disconnected');
    localStorage.removeItem('psycheai_token');
  }
}

export const db = new DriveBackend();
